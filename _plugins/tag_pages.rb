# Generates a page per tag at /tags/<slug>/ for tags used by at least MIN_POSTS posts,
# and exposes `site.tag_index` (all tags, sorted by name) to the /tags/ index page and post layout.
# Tag pages with fewer than INDEX_MIN_POSTS posts are thin: they get `noindex: true` (robots meta in
# _includes/head.html) and `sitemap: false` (jekyll-sitemap), but stay linked for readers.
# Tested in test/tag_pages_test.rb.
module TagPages
  MIN_POSTS = 2
  INDEX_MIN_POSTS = 4

  # Slugify would turn these into 'net', 'c' and 'asp-net'.
  SLUG_OVERRIDES = { '.net' => 'dotnet', 'c#' => 'csharp', 'asp.net' => 'aspnet' }.freeze

  def self.slug(tag)
    SLUG_OVERRIDES.fetch(tag.to_s.downcase) { Jekyll::Utils.slugify(tag.to_s) }
  end

  # All tags of the given posts (objects with #data and #date), sorted by name, each with its posts
  # (newest first), count and url (nil when the tag has too few posts for a page).
  def self.build_index(posts)
    grouped = {}
    posts.each do |post|
      Array(post.data['tags']).each do |tag|
        slug = slug(tag)
        next if slug.empty?

        (grouped[slug] ||= { 'name' => tag.to_s, 'slug' => slug, 'posts' => [] })['posts'] << post
      end
    end

    grouped.values.sort_by { |e| e['name'].downcase }.each do |entry|
      entry['posts'] = entry['posts'].sort_by(&:date).reverse
      entry['count'] = entry['posts'].size
      entry['url'] = entry['count'] >= MIN_POSTS ? "/tags/#{entry['slug']}/" : nil
    end
  end

  # Front matter of the generated page for one index entry.
  def self.page_data(entry, site_title, default_image)
    data = {
      'layout' => 'tag',
      'title' => entry['name'],
      'tag' => entry['name'],
      'description' => "All #{entry['count']} blog posts tagged #{entry['name']} on #{site_title}.",
      'permalink' => entry['url'],
      'image' => default_image,
    }
    data.merge!('noindex' => true, 'sitemap' => false) if entry['count'] < INDEX_MIN_POSTS
    data
  end

  class TagPage < Jekyll::PageWithoutAFile
    def initialize(site, entry)
      super(site, site.source, File.join('tags', entry['slug']), 'index.html')
      @data = TagPages.page_data(entry, site.config['title'], site.config['default_image'])
      @content = ''
    end
  end

  class Generator < Jekyll::Generator
    safe true
    priority :low

    def generate(site)
      index = TagPages.build_index(site.posts.docs)
      index.each { |entry| site.pages << TagPage.new(site, entry) if entry['url'] }

      site.config['tag_index'] = index
      site.config['tag_urls'] = index.each_with_object({}) { |e, h| h[e['name']] = e['url'] if e['url'] }
    end
  end
end
