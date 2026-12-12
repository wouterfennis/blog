# Swaps every ```mermaid block in posts and projects for the SVGs that `npm run diagrams`
# (.claude/scripts/render-diagrams.mjs) rendered into assets/diagrams/: a light and a dark <img>,
# the theme CSS shows one, and the diagram source as text in a <details> below.
# The alt text comes from accTitle/accDescr in the block. A block without SVGs stays a code block
# and logs a warning; `npm run check:diagrams` fails CI in that case.
# Keep BLOCK, the normalisation and the hash in step with .claude/scripts/lib.mjs (mermaidBlocks, diagramHash).
require 'cgi'
require 'digest'

module MermaidDiagrams
  BLOCK = /^```mermaid[ \t]*\r?\n(.*?)\r?\n```[ \t]*\r?$/m
  DIR = '/assets/diagrams'

  module_function

  def hash(source)
    Digest::SHA256.hexdigest(source)[0, 12]
  end

  # accTitle and accDescr (single line or { block }), as in lib.mjs diagramText.
  def text(source)
    title = source[/^\s*accTitle\s*:\s*(.+)$/, 1].to_s.strip
    block = source[/^\s*accDescr\s*\{(.*?)\}/m, 1]
    description = (block || source[/^\s*accDescr\s*:\s*(.+)$/, 1]).to_s.gsub(/\s+/, ' ').strip
    [title, description]
  end

  def alt(source)
    title, description = text(source)
    parts = [title, description].reject(&:empty?)
    parts.empty? ? 'Diagram' : parts.join(': ')
  end

  # Intrinsic size from the SVG's viewBox, so the <img> reserves its space (no layout shift).
  def size(svg)
    box = svg[/viewBox="([^"]+)"/, 1]
    return nil unless box

    _x, _y, w, h = box.split(/[\s,]+/).map(&:to_f)
    [w.round, h.round]
  end

  def process(markdown, site_source, baseurl)
    markdown.gsub(BLOCK) do |block|
      source = Regexp.last_match(1).gsub("\r\n", "\n")
      name = hash(source)
      light = File.join(site_source, DIR, "#{name}-light.svg")
      dark = File.join(site_source, DIR, "#{name}-dark.svg")
      unless File.file?(light) && File.file?(dark)
        Jekyll.logger.warn 'Mermaid:', "no SVGs for diagram #{name}; run `npm run diagrams`"
        next block
      end

      figure(source, name, size(File.read(light)), baseurl.to_s)
    end
  end

  def figure(source, name, size, baseurl)
    alt = CGI.escapeHTML(alt(source))
    dims = size ? %( width="#{size[0]}" height="#{size[1]}") : ''
    imgs = %w[light dark].map do |variant|
      %(<img class="diagram__img diagram__img--#{variant}" src="#{baseurl}#{DIR}/#{name}-#{variant}.svg" alt="#{alt}"#{dims}>)
    end
    # {% raw %} keeps Liquid away from the diagram source, which is rendered after this hook.
    <<~HTML
      {% raw %}
      <figure class="diagram">
      #{imgs.join("\n")}
      <details class="diagram__source"><summary>Diagram as text</summary><pre><code>#{CGI.escapeHTML(source)}</code></pre></details>
      </figure>
      {% endraw %}
    HTML
  end
end

# :documents hooks run after the :posts hook in raw_markdown.rb, so llms-full.txt keeps the Mermaid source.
Jekyll::Hooks.register :documents, :pre_render do |doc|
  next unless doc.content.include?('```mermaid')

  doc.content = MermaidDiagrams.process(doc.content, doc.site.source, doc.site.baseurl)
end
