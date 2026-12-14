# Tests for _plugins/image_attributes.rb: image size detection per format and the lazy/eager rules.
# Run: npm run test:ruby   (or: bundle exec ruby -Itest test/image_attributes_test.rb)
# Fixtures in test/fixtures/images are 37x21 images generated with sharp, one per supported encoding.
require 'stringio'
require_relative 'test_helper'
require_relative '../_plugins/image_attributes'

class ImageAttributesTest < Minitest::Test
  FakeSite = Struct.new(:source, :baseurl)
  SITE = FakeSite.new(File.expand_path('fixtures', __dir__), '')

  %w[sample.png sample.gif sample.jpg progressive.jpg lossy.webp lossless.webp alpha.webp].each do |name|
    define_method("test_reads_size_of_#{name.tr('.', '_')}") do
      assert_equal [37, 21], ImageAttributes.dimensions(SITE, "/images/#{name}")
    end
  end

  def test_ignores_query_string_and_baseurl
    site = FakeSite.new(SITE.source, '/blog')
    assert_equal [37, 21], ImageAttributes.dimensions(site, '/blog/images/sample.png?v=2#x')
  end

  def test_returns_nil_for_missing_or_unsupported_files
    assert_nil ImageAttributes.dimensions(SITE, '/images/missing.png')
    assert_nil ImageAttributes.dimensions(SITE, '/images')
  end

  def test_adds_size_but_keeps_explicit_attributes
    html = '<img src="/images/sample.png"><img src="/images/sample.png" width="5" loading="eager">'
    out = ImageAttributes.process(SITE, html, false)
    assert_includes out, '<img src="/images/sample.png" width="37" height="21">'
    assert_includes out, '<img src="/images/sample.png" width="5" loading="eager">'
  end

  def test_skips_external_images
    html = '<img src="https://example.com/a.png"><img src="//cdn.example.com/a.png">'
    assert_equal html, ImageAttributes.process(SITE, html, true)
  end

  def test_first_post_image_is_eager_and_later_ones_are_lazy
    html = '<div class="post-content"><img src="/images/sample.png"><img src="/images/sample.jpg"></div>'
    first, second = ImageAttributes.process(SITE, html, true).scan(/<img[^>]*>/)
    refute_includes first, 'loading='
    assert_includes second, 'loading="lazy" decoding="async"'
  end

  def test_images_outside_post_content_are_not_lazy
    html = '<header><img src="/images/sample.png"></header><div class="page-content"><img src="/images/sample.jpg"></div>'
    refute_includes ImageAttributes.process(SITE, html, false), 'loading='
  end

  def test_first_post_tile_is_eager_and_later_tiles_are_lazy
    tile = '<img class="post-tile__image" src="/images/sample.png">'
    first, second = ImageAttributes.process(SITE, tile * 2, false).scan(/<img[^>]*>/)
    refute_includes first, 'loading='
    assert_includes second, 'loading="lazy"'
  end

  def test_project_tiles_follow_the_same_eager_then_lazy_rule
    tile = '<img class="project-tile__image" src="/images/sample.png">'
    first, second = ImageAttributes.process(SITE, tile * 2, false).scan(/<img[^>]*>/)
    refute_includes first, 'loading='
    assert_includes second, 'loading="lazy"'
  end

  # The post image and the tile each have their own "first" (a related-posts tile below the content).
  def test_first_tile_after_the_post_images_is_still_eager
    tile = '<img class="post-tile__image" src="/images/sample.png">'
    html = %(<div class="post-content"><img src="/images/sample.png"><img src="/images/sample.jpg">#{tile * 2}</div>)
    images = ImageAttributes.process(SITE, html, true).scan(/<img[^>]*>/)
    assert_equal [false, true, false, true], images.map { |img| img.include?('loading="lazy"') }
  end

  def test_unknown_formats_get_no_size
    assert_nil ImageAttributes.read_size(StringIO.new('<svg/>'), '.svg')
    assert_nil ImageAttributes.webp_size(StringIO.new('RIFF....WEBPXXXX' + ("\0" * 14)))
  end
end
