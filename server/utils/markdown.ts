import hljs from 'highlight.js'
import MarkdownIt from 'markdown-it'
import container from 'markdown-it-container'

const md = new MarkdownIt({
  html: true,
  linkify: true,
  highlight(code, rawLang) {
    const lang = rawLang === 'vue'
      ? 'xml'
      : rawLang
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code>${hljs.highlight(code, { language: lang, ignoreIllegals: true }).value}</code></pre>`
      }
      catch {
        // fall through to default
      }
    }
    return ''
  },
})

type ContainerPlugin = (
  md: InstanceType<typeof MarkdownIt>,
  name: string,
  options?: { render: (tokens: { nesting: number }[], idx: number) => string },
) => void

md.use(container as unknown as ContainerPlugin, 'highlight', {
  render(tokens, idx) {
    const token = tokens[idx]
    if (!token)
      return ''
    if (token.nesting === 1)
      return '<div class="rounded border border-amber-200/35 bg-[#FFF8DE] px-5">'
    return '</div>'
  },
})

export function renderMarkdown(content: string): string {
  return md.render(content)
}
