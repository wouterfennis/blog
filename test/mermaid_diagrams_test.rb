# Tests for _plugins/mermaid_diagrams.rb: the shared hash, the alt text and the block replacement.
# Run: npm run test:ruby   (or: bundle exec ruby -Itest test/mermaid_diagrams_test.rb)
# test/fixtures/diagrams is a fake site source holding SVGs for the diagram 'graph TD\n  A --> B'.
require_relative 'test_helper'
require_relative '../_plugins/mermaid_diagrams'

class MermaidDiagramsTest < Minitest::Test
  SOURCE = File.expand_path('fixtures/diagrams', __dir__)
  DIAGRAM = "graph TD\n  A --> B"

  def test_hash_matches_the_node_script
    # Same value as diagramHash in .claude/scripts/lib.test.mjs.
    assert_equal '1eba6c28fd9d', MermaidDiagrams.hash(DIAGRAM)
  end

  def test_alt_text_from_acc_title_and_description
    assert_equal 'Flow: A goes to B', MermaidDiagrams.alt("graph TD\n  accTitle: Flow\n  accDescr: A goes to B")
    assert_equal 'Steps: one two', MermaidDiagrams.alt("sequenceDiagram\n  accTitle: Steps\n  accDescr {\n  one\n  two\n  }")
    assert_equal 'Diagram', MermaidDiagrams.alt('graph TD')
  end

  def test_size_from_view_box
    assert_equal [300, 120], MermaidDiagrams.size('<svg viewBox="-50 -10 300.4 120">')
    assert_nil MermaidDiagrams.size('<svg width="10">')
  end

  def test_replaces_block_with_both_variants_and_the_source
    markdown = "Intro\r\n\r\n```mermaid\r\n#{DIAGRAM.gsub("\n", "\r\n")}\r\n```\r\n\r\nAfter"
    out = MermaidDiagrams.process(markdown, SOURCE, '/blog')
    assert_includes out, '<img class="diagram__img diagram__img--light" src="/blog/assets/diagrams/1eba6c28fd9d-light.svg" alt="Diagram" width="300" height="120">'
    assert_includes out, 'src="/blog/assets/diagrams/1eba6c28fd9d-dark.svg"'
    assert_includes out, "<pre><code>graph TD\n  A --&gt; B</code></pre>"
    assert_includes out, '{% raw %}'
    refute_includes out, '```mermaid'
    assert out.end_with?("After")
  end

  def test_keeps_block_without_svgs
    markdown = "```mermaid\ngraph LR\n  X --> Y\n```"
    assert_equal markdown, MermaidDiagrams.process(markdown, SOURCE, '')
  end
end
