# Tests for _plugins/structured_data.rb: the linked JSON-LD graph per page type and the og:image size.
# Run: npm run test:ruby   (or: bundle exec ruby -Itest test/structured_data_test.rb)
require_relative 'test_helper'
require_relative '../_plugins/image_attributes'
require_relative '../_plugins/structured_data'

class StructuredDataTest < Minitest::Test
  CONFIG = {
    'url' => 'https://example.com', 'title' => 'Blog', 'description' => 'About code',
    'author' => { 'name' => 'Ada' }, 'category_labels' => { 'CI CD' => 'CI/CD' }
  }.freeze
  CTX = StructuredData.context(CONFIG)
  FakeSite = Struct.new(:source, :baseurl, :config)
  SITE = FakeSite.new(File.expand_path('fixtures', __dir__), '', CONFIG)
  PERSON_ID = 'https://example.com/#person'

  def test_home_website_uses_site_title_and_links_the_person
    out = StructuredData.transform({ '@type' => 'WebSite', 'name' => 'Ada', 'sameAs' => ['x'] }, { url: '/' }, CTX)
    assert_equal 'https://example.com/#website', out['@id']
    assert_equal 'Blog', out['name']
    assert_equal PERSON_ID, out['publisher']['@id']
    refute out.key?('sameAs')
  end

  def test_drops_website_on_other_pages
    assert_nil StructuredData.transform({ '@type' => 'WebSite' }, { url: '/about/' }, CTX)
  end

  def test_blog_posting_gets_graph_links_and_extra_fields
    doc = { url: '/p/', collection: 'posts', html: '<p>One two <b>three</b></p>', image_size: [800, 600],
            data: { 'categories' => ['CI CD'], 'tags' => %w[git ci], 'series' => 'Pipelines' } }
    out = StructuredData.transform({ '@type' => 'BlogPosting', 'image' => 'https://example.com/a.png' }, doc, CTX)
    assert_equal PERSON_ID, out['author']['@id']
    assert_equal PERSON_ID, out['publisher']['@id']
    assert_equal 'CI/CD', out['articleSection']
    assert_equal %w[git ci], out['keywords']
    assert_equal 3, out['wordCount']
    assert_equal 'en', out['inLanguage']
    assert_equal({ '@type' => 'ImageObject', 'url' => 'https://example.com/a.png', 'width' => 800, 'height' => 600 }, out['image'])
    assert_equal [{ '@id' => 'https://example.com/#website' }, { '@type' => 'CreativeWorkSeries', 'name' => 'Pipelines' }],
                 out['isPartOf']
  end

  def test_post_without_image_size_keeps_the_image_url
    doc = { url: '/p/', collection: 'posts', data: {} }
    out = StructuredData.transform({ '@type' => 'BlogPosting', 'image' => 'https://cdn/x.png' }, doc, CTX)
    assert_equal 'https://cdn/x.png', out['image']
    refute out.key?('articleSection')
    refute out.key?('wordCount')
  end

  def test_project_becomes_software_source_code
    doc = { url: '/projects/x/', collection: 'projects',
            data: { 'title' => 'X', 'description' => 'Tool', 'github_url' => 'https://github.com/a/x',
                    'tags' => %w[dotnet csharp powershell] } }
    out = StructuredData.transform({ '@type' => 'BlogPosting', 'url' => 'https://example.com/projects/x/',
                                     'datePublished' => '2026-01-01' }, doc, CTX)
    assert_equal 'SoftwareSourceCode', out['@type']
    assert_equal 'https://github.com/a/x', out['codeRepository']
    assert_equal ['C#', 'PowerShell'], out['programmingLanguage']
    refute out.key?('datePublished')
  end

  def test_project_image_becomes_an_image_object
    doc = { url: '/projects/x/', collection: 'projects', data: { 'title' => 'X' }, image_size: [1200, 600] }
    out = StructuredData.transform({ '@type' => 'BlogPosting', 'image' => 'https://example.com/x.png' }, doc, CTX)
    assert_equal({ '@type' => 'ImageObject', 'url' => 'https://example.com/x.png', 'width' => 1200, 'height' => 600 },
                 out['image'])
  end

  def test_profile_page_person_gets_the_shared_id
    out = StructuredData.transform({ '@type' => 'ProfilePage', 'mainEntity' => { 'name' => 'Ada' } }, { url: '/about/' }, CTX)
    assert_equal PERSON_ID, out['mainEntity']['@id']
    assert_equal 'Ada', out['mainEntity']['name']
  end

  def test_web_page_and_other_types
    page = StructuredData.transform({ '@type' => 'WebPage' }, { url: '/c/' }, CTX)
    assert_equal({ '@id' => 'https://example.com/#website' }, page['isPartOf'])
    crumbs = { '@type' => 'BreadcrumbList' }
    assert_equal crumbs, StructuredData.transform(crumbs, { url: '/c/' }, CTX)
  end

  def test_process_rewrites_blocks_and_adds_og_image_size
    html = <<~HTML
      <meta property="og:image" content="https://example.com/images/sample.png" />
      <script type="application/ld+json">{"@type":"WebSite"}</script>
      <script type="application/ld+json">{broken</script>
    HTML
    out = StructuredData.process(html, { url: '/about/' }, CTX, SITE)
    assert_includes out, '<meta property="og:image:width" content="37" />'
    assert_includes out, '<meta property="og:image:height" content="21" />'
    refute_includes out, '"WebSite"'
    assert_includes out, '{broken'
  end

  def test_external_og_image_gets_no_size
    html = '<meta property="og:image" content="https://cdn.example.org/a.png" />'
    assert_equal html, StructuredData.process(html, { url: '/' }, CTX, SITE)
  end
end
