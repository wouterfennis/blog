# Tests for _plugins/raw_markdown.rb: absolute image URLs and the header of the per-post Markdown copy.
# Run: npm run test:ruby   (or: bundle exec ruby -Itest test/raw_markdown_test.rb)
require_relative 'test_helper'
require 'tmpdir'
require_relative '../_plugins/raw_markdown'

class RawMarkdownTest < Minitest::Test
  FakeSite = Struct.new(:config)
  FakePost = Struct.new(:data, :url, :date, :site, :content)
  SITE = FakeSite.new({ 'author' => { 'name' => 'Ada' }, 'category_labels' => { 'CI CD' => 'CI/CD' } })

  def post(data, content = "Intro\n\n![Alt]({{ '/a.png' | relative_url }})\n")
    FakePost.new(data, '/2026/01/02/hello/', Time.new(2026, 1, 2), SITE, content)
  end

  def test_makes_liquid_image_paths_absolute
    assert_equal '![x](https://x.test/a.png)', RawMarkdown.absolute("![x]({{ '/a.png' | relative_url }})", 'https://x.test')
  end

  def test_document_has_header_and_body
    data = { 'title' => 'Hello', 'description' => 'Short', 'categories' => ['Programming', 'CI CD'], 'tags' => %w[a b],
             'last_modified_at' => Time.new(2026, 3, 4) }
    doc = RawMarkdown.document(post(data), 'https://x.test')
    assert doc.start_with?("# Hello\n\n> Short\n\nURL: https://x.test/2026/01/02/hello/\n")
    assert_includes doc, 'Published: 2026-01-02, updated 2026-03-04'
    assert_includes doc, 'Author: Ada (https://x.test/about/)'
    assert_includes doc, "Categories: Programming, CI/CD\nTags: a, b\n\n---\n\nIntro"
    assert_includes doc, '![Alt](https://x.test/a.png)'
  end

  def test_document_without_optional_fields
    doc = RawMarkdown.document(post({ 'title' => 'Bare' }, 'Text'), 'https://x.test')
    refute_includes doc, '> '
    refute_includes doc, 'updated'
    assert doc.end_with?("---\n\nText\n")
  end

  def test_generator_writes_a_markdown_copy_per_post
    Dir.mktmpdir do |dir|
      site = Jekyll::Site.new(Jekyll.configuration('source' => dir, 'destination' => File.join(dir, '_site'),
                                                   'quiet' => true, 'url' => 'https://x.test'))
      site.posts.docs << FakePost.new({ 'title' => 'Hi' }, '/2026/01/02/hi/', Time.new(2026, 1, 2), site, 'Body')
      RawMarkdown::Generator.new.generate(site)
      copy = site.static_files.last
      assert_instance_of RawMarkdown::Copy, copy
      assert copy.modified?
      assert_kind_of Time, copy.modified_time
      assert copy.write(site.dest)
      written = File.read(File.join(site.dest, '2026/01/02/hi/index.md'))
      assert written.start_with?("# Hi\n\nURL: https://x.test/2026/01/02/hi/")
      assert written.end_with?("---\n\nBody\n")
    end
  end
end
