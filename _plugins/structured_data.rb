# Turns the JSON-LD that jekyll-seo-tag emits into one linked graph, and adds what the tag cannot:
# - fixed ids: the author is `<url>/#person` (fully described by the ProfilePage on /about/), the site
#   is `<url>/#website`; every page refers to them instead of repeating loose copies.
# - WebSite (home): the site title as name, publisher = the person. The tag's second WebSite on /about/
#   is dropped, because about.md carries the ProfilePage.
# - BlogPosting (posts): articleSection (category label), inLanguage, keywords (tags), wordCount,
#   isPartOf (site and series), image as ImageObject with its size.
# - Projects: SoftwareSourceCode with codeRepository (github_url) and programmingLanguage (from the
#   tags, see LANGUAGE_TAGS) instead of a BlogPosting with build-time dates.
# - og:image:width/height meta tags for local images (sizes from _plugins/image_attributes.rb).
# Tests: test/structured_data_test.rb.
require 'json'

module StructuredData
  extend self

  JSON_LD = %r{<script type="application/ld\+json">(.*?)</script>}m
  OG_IMAGE = %r{<meta property="og:image" content="([^"]+)" />}
  # Project tags that name a programming language, mapped to the language's display name.
  LANGUAGE_TAGS = { 'csharp' => 'C#', 'powershell' => 'PowerShell', 'ruby' => 'Ruby',
                    'javascript' => 'JavaScript', 'typescript' => 'TypeScript', 'bicep' => 'Bicep' }.freeze

  # Site-wide values every transform needs, from _config.yml.
  def context(config)
    url = config['url'].to_s.chomp('/')
    author = config['author'].is_a?(Hash) ? config['author']['name'] : config['author'].to_s
    {
      url: url,
      lang: config['lang'] || 'en',
      person: { '@type' => 'Person', '@id' => "#{url}/#person", 'name' => author, 'url' => "#{url}/about/" },
      website: { '@id' => "#{url}/#website" },
      title: config['title'],
      description: config['description'],
      labels: config['category_labels'] || {}
    }
  end

  # doc: { url:, collection:, data: (front matter), html: (rendered content), image_size: [w, h] or nil }
  # Returns the new JSON-LD object, or nil to drop the block.
  def transform(data, doc, ctx)
    case data['@type']
    when 'WebSite' then doc[:url] == '/' ? website(data, ctx) : nil
    when 'BlogPosting'
      doc[:collection] == 'projects' ? project(data, doc, ctx) : post(data, doc, ctx)
    when 'WebPage' then data.merge('author' => ctx[:person], 'isPartOf' => ctx[:website], 'inLanguage' => ctx[:lang])
    when 'ProfilePage' then profile(data, ctx)
    else data
    end
  end

  def website(data, ctx)
    {
      '@context' => 'https://schema.org', '@type' => 'WebSite', '@id' => ctx[:website]['@id'],
      'url' => "#{ctx[:url]}/", 'name' => ctx[:title], 'description' => ctx[:description],
      'inLanguage' => ctx[:lang], 'publisher' => ctx[:person], 'image' => data['image']
    }.compact
  end

  def post(data, doc, ctx)
    fm = doc[:data]
    section = Array(fm['categories']).first
    part_of = [ctx[:website]]
    part_of << { '@type' => 'CreativeWorkSeries', 'name' => fm['series'] } if fm['series']
    data.merge(
      'author' => ctx[:person], 'publisher' => ctx[:person], 'isPartOf' => part_of,
      'articleSection' => section && ctx[:labels].fetch(section, section),
      'inLanguage' => ctx[:lang], 'keywords' => fm['tags'], 'wordCount' => word_count(doc[:html]),
      'image' => image_object(data['image'], doc[:image_size])
    ).compact
  end

  def project(data, doc, ctx)
    fm = doc[:data]
    languages = Array(fm['tags']).filter_map { |t| LANGUAGE_TAGS[t] }.uniq
    {
      '@context' => 'https://schema.org', '@type' => 'SoftwareSourceCode', '@id' => "#{data['url']}#software",
      'name' => fm['title'], 'description' => fm['description'], 'url' => data['url'],
      'codeRepository' => fm['github_url'], 'programmingLanguage' => languages.empty? ? nil : languages,
      'keywords' => fm['tags'], 'author' => ctx[:person], 'isPartOf' => ctx[:website],
      'image' => image_object(data['image'], doc[:image_size])
    }.compact
  end

  # The about.md ProfilePage: its Person is the one every other page refers to.
  def profile(data, ctx)
    person = (data['mainEntity'] || {}).merge('@id' => ctx[:person]['@id'])
    data.merge('isPartOf' => ctx[:website], 'mainEntity' => person)
  end

  def image_object(url, size)
    return url unless url.is_a?(String) && size

    { '@type' => 'ImageObject', 'url' => url, 'width' => size[0], 'height' => size[1] }
  end

  def word_count(html)
    return nil unless html

    html.gsub(/<[^>]+>/, ' ').split.size
  end

  # Size of a local image given by absolute URL, via ImageAttributes.dimensions.
  def image_size(site, url)
    return nil unless url.is_a?(String) && defined?(ImageAttributes)

    base = site.config['url'].to_s.chomp('/')
    return nil unless url.start_with?("#{base}/")

    ImageAttributes.dimensions(site, url.delete_prefix(base))
  end

  def process(output, doc, ctx, site)
    output = output.gsub(JSON_LD) do |block|
      data = begin
        JSON.parse(Regexp.last_match(1))
      rescue JSON::ParserError
        next block
      end
      result = transform(data, doc.merge(image_size: image_size(site, data['image'])), ctx)
      result ? %(<script type="application/ld+json">#{JSON.generate(result)}</script>) : ''
    end
    output.sub(OG_IMAGE) do |tag|
      size = image_size(site, Regexp.last_match(1))
      next tag unless size

      %(#{tag}\n<meta property="og:image:width" content="#{size[0]}" />\n<meta property="og:image:height" content="#{size[1]}" />)
    end
  end
end

Jekyll::Hooks.register %i[pages documents], :post_render do |item|
  next unless item.output_ext == '.html'

  collection = item.respond_to?(:collection) && item.collection ? item.collection.label : nil
  doc = { url: item.url, collection: collection, data: item.data, html: collection == 'posts' ? item.content : nil }
  item.output = StructuredData.process(item.output, doc, StructuredData.context(item.site.config), item.site)
end
