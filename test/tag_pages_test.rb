# Tests for _plugins/tag_pages.rb: the tag index (slugs, counts, urls) and noindex on thin tag pages.
# Run: npm run test:ruby   (or: bundle exec ruby -Itest test/tag_pages_test.rb)
require_relative 'test_helper'
require_relative '../_plugins/tag_pages'

class TagPagesTest < Minitest::Test
  FakePost = Struct.new(:data, :date)

  def post(day, *tags)
    FakePost.new({ 'tags' => tags }, Time.utc(2024, 1, day))
  end

  def test_slug_overrides_and_slugify
    assert_equal 'dotnet', TagPages.slug('.NET')
    assert_equal 'csharp', TagPages.slug('c#')
    assert_equal 'code-coverage', TagPages.slug('code coverage')
  end

  def test_index_sorts_by_name_counts_and_links_only_shared_tags
    index = TagPages.build_index([post(1, 'zeta', 'alpha'), post(2, 'Alpha'), post(3, '!!!')])
    assert_equal %w[alpha zeta], index.map { |e| e['name'] }
    alpha, zeta = index
    assert_equal 2, alpha['count']
    assert_equal '/tags/alpha/', alpha['url']
    assert_equal Time.utc(2024, 1, 2), alpha['posts'].first.date
    assert_nil zeta['url']
  end

  def test_thin_tag_page_is_noindex_and_left_out_of_sitemap
    data = TagPages.page_data({ 'name' => 'git', 'count' => 3, 'url' => '/tags/git/' }, 'Blog', '/a.png')
    assert_equal true, data['noindex']
    assert_equal false, data['sitemap']
    assert_equal 'All 3 blog posts tagged git on Blog.', data['description']
    assert_equal '/a.png', data['image']
  end

  def test_tag_page_with_enough_posts_is_indexable
    data = TagPages.page_data({ 'name' => 'git', 'count' => TagPages::INDEX_MIN_POSTS, 'url' => '/tags/git/' }, 'Blog', nil)
    refute data.key?('noindex')
    refute data.key?('sitemap')
    assert_equal '/tags/git/', data['permalink']
  end

  def test_generator_adds_pages_and_site_config
    config = Jekyll::Configuration::DEFAULTS.merge(
      'source' => File.expand_path('fixtures', __dir__), 'title' => 'Blog', 'quiet' => true
    )
    site = Jekyll::Site.new(config)
    site.posts.docs.replace([post(1, 'git'), post(2, 'git', 'ruby')])
    TagPages::Generator.new.generate(site)

    page = site.pages.find { |p| p.data['tag'] == 'git' }
    assert_equal '/tags/git/', page.data['permalink']
    assert_equal true, page.data['noindex']
    assert_equal({ 'git' => '/tags/git/' }, site.config['tag_urls'])
    assert_equal %w[git ruby], site.config['tag_index'].map { |e| e['name'] }
  end
end
