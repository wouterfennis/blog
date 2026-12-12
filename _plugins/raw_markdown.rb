# The original Markdown of each post, for readers that prefer text over HTML (AI answer engines):
# - `post.raw_markdown` for templates (llms-full.txt), because `post.content` is rendered HTML by then;
# - a Markdown copy of every post at `<post url>index.md`, with a short header (title, URL, dates,
#   author, categories, tags), advertised by <link rel="alternate" type="text/markdown"> in head.html.
# Liquid image paths are replaced by absolute URLs so the text is usable outside Jekyll.
# Tests: test/raw_markdown_test.rb.
require 'fileutils'

module RawMarkdown
  module_function

  def absolute(markdown, base)
    markdown.gsub(/\{\{\s*'([^']+)'\s*\|\s*relative_url\s*\}\}/) { "#{base}#{Regexp.last_match(1)}" }
  end

  # The Markdown copy of a post: header lines, then the body as written.
  def document(post, base)
    data = post.data
    lines = ["# #{data['title']}", '']
    lines += ["> #{data['description']}", ''] if data['description']
    lines << "URL: #{base}#{post.url}"
    published = "Published: #{post.date.strftime('%Y-%m-%d')}"
    modified = data['last_modified_at']
    published += ", updated #{modified.strftime('%Y-%m-%d')}" if modified.respond_to?(:strftime)
    lines << published
    author = post.site.config['author']
    lines << "Author: #{author['name']} (#{base}/about/)" if author.is_a?(Hash)
    labels = post.site.config['category_labels'] || {}
    lines << "Categories: #{Array(data['categories']).map { |c| labels.fetch(c, c) }.join(', ')}"
    lines << "Tags: #{Array(data['tags']).join(', ')}"
    "#{lines.join("\n")}\n\n---\n\n#{absolute(post.content, base).strip}\n"
  end

  # A generated file that Jekyll copies as is: no Liquid, no Markdown conversion, not in the sitemap.
  class Copy < Jekyll::StaticFile
    def initialize(site, dir, content)
      super(site, site.source, dir, 'index.md')
      @content = content
    end

    def write(dest)
      path = destination(dest)
      FileUtils.mkdir_p(File.dirname(path))
      File.write(path, @content)
      true
    end

    def modified?
      true
    end

    def modified_time
      Time.now
    end
  end

  # Runs before rendering, so post.content is still the Markdown source.
  class Generator < Jekyll::Generator
    priority :lowest

    def generate(site)
      base = site.config['url'].to_s
      site.posts.docs.each do |post|
        site.static_files << Copy.new(site, post.url, RawMarkdown.document(post, base))
      end
    end
  end
end

Jekyll::Hooks.register :posts, :pre_render do |post|
  post.data['raw_markdown'] = RawMarkdown.absolute(post.content, post.site.config['url'].to_s)
end
