# Adds width/height (prevents layout shift) and loading="lazy" (saves bandwidth) to local <img> tags
# in rendered pages and posts. The first image in the post content and the first post tile stay eager,
# because they are the most likely largest-contentful-paint element.
module ImageAttributes
  IMG_TAG = /<img\b[^>]*>/i

  extend self

  LAZY = ' loading="lazy" decoding="async"'

  def process(site, output, in_post)
    content_start = output.index('class="post-content') || output.index('class="page-content')
    # The first image of each kind stays eager; the flag flips once that image has been seen.
    eager_left = { content: true, tile: true }

    output.gsub(IMG_TAG) do |tag|
      # Read the position first: the regexes below overwrite Regexp.last_match.
      pos = Regexp.last_match.begin(0)
      src = tag[/\bsrc="([^"]+)"/i, 1]
      next tag unless local?(src)

      in_post_content = in_post && content_start && pos > content_start
      extra = size_attributes(site, tag, src) + loading_attributes(tag, in_post_content, eager_left)
      extra.empty? ? tag : tag.sub(/\s*\/?>\z/) { |m| "#{extra}#{m}" }
    end
  end

  # Only site-relative images (/assets/...) can be measured; protocol-relative //host/... cannot.
  def local?(src)
    src&.start_with?('/') && !src.start_with?('//')
  end

  def size_attributes(site, tag, src)
    return '' if tag =~ /\bwidth=/i

    size = dimensions(site, src)
    size ? %( width="#{size[0]}" height="#{size[1]}") : ''
  end

  # Post images and post or project tiles load lazily, except the first of each (the likely LCP element).
  def loading_attributes(tag, in_post_content, eager_left)
    return '' if tag =~ /\bloading=/i

    is_tile = tag.include?('post-tile__image') || tag.include?('project-tile__image')
    if in_post_content && eager_left[:content]
      eager_left[:content] = false
      ''
    elsif is_tile && eager_left[:tile]
      eager_left[:tile] = false
      ''
    elsif is_tile || in_post_content
      LAZY
    else
      ''
    end
  end

  def dimensions(site, src)
    path = File.join(site.source, src.sub(/[?#].*\z/, '').sub(/\A#{Regexp.escape(site.baseurl.to_s)}/, ''))
    return nil unless File.file?(path)

    File.open(path, 'rb') { |f| read_size(f, File.extname(path).downcase) }
  rescue StandardError
    nil
  end

  def read_size(f, ext)
    case ext
    when '.png'
      f.read(16)
      f.read(8).unpack('NN')
    when '.gif'
      f.read(6)
      f.read(4).unpack('vv')
    when '.jpg', '.jpeg'
      jpeg_size(f)
    when '.webp'
      webp_size(f)
    else
      nil # SVG and other formats: no size attributes
    end
  end

  # Start-of-frame markers hold the size: every 0xC0-0xCF except DHT (C4), JPG (C8) and DAC (CC).
  JPEG_SOF = ((0xC0..0xCF).to_a - [0xC4, 0xC8, 0xCC]).freeze

  def jpeg_size(f)
    f.read(2)
    loop do
      marker = f.read(2)
      return nil unless marker && marker.bytesize == 2

      type = marker.getbyte(1)
      len = f.read(2).unpack1('n')
      if JPEG_SOF.include?(type)
        _precision, h, w = f.read(5).unpack('Cnn')
        return [w, h]
      end
      f.read(len - 2)
    end
  end

  def webp_size(f)
    header = f.read(30)
    case header[12, 4]
    when 'VP8 ' then header[26, 4].unpack('vv').map { |v| v & 0x3FFF }
    when 'VP8L'
      bits = header[21, 4].unpack1('V')
      [(bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1]
    when 'VP8X'
      w = header[24, 3].unpack('C3')
      h = header[27, 3].unpack('C3')
      [(w[0] | (w[1] << 8) | (w[2] << 16)) + 1, (h[0] | (h[1] << 8) | (h[2] << 16)) + 1]
    else
      nil # not a WebP variant we know
    end
  end
end

Jekyll::Hooks.register :pages, :post_render do |page|
  next unless page.output_ext == '.html'

  page.output = ImageAttributes.process(page.site, page.output, false)
end

Jekyll::Hooks.register :documents, :post_render do |doc|
  next unless doc.output_ext == '.html'

  doc.output = ImageAttributes.process(doc.site, doc.output, doc.collection.label == 'posts')
end
