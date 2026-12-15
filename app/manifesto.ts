import type { MarkdownRoot, MinimalNode } from '@nuxt/content'

function marker(node: MinimalNode) {
  if (!Array.isArray(node) || node[0] !== 'p') return
  const strong = node[2]
  if (!Array.isArray(strong) || strong[0] !== 'strong' || typeof strong[2] !== 'string') return
  return /^(\d{2} ·) (.+)\.$/.exec(strong[2])
}

// Move the principles to the index without parsing Markdown a second time.
// Keep each mechanism, code span and diagram in the same group as its claim.
export function splitManifesto(body: MarkdownRoot) {
  const nodes = body.value
  const first = nodes.findIndex((node) => marker(node))
  const start = nodes.findLastIndex(
    (node, i) => i < first && Array.isArray(node) && node[0] === 'h2',
  )
  const next = nodes.findIndex((node, i) => i > first && Array.isArray(node) && node[0] === 'h2')
  const end = next < 0 ? nodes.length : next
  const section = nodes[start]
  const rule = nodes.find((node) => Array.isArray(node) && node[0] === 'rule')
  const paragraph = rule?.[2]
  if (!Array.isArray(section) || !Array.isArray(paragraph) || typeof paragraph[2] !== 'string')
    return
  const groups: {
    id: string
    title: string
    entries: { number: string; title: string; value: MinimalNode[] }[]
  }[] = []
  const intro: MinimalNode[] = []
  for (const node of nodes.slice(start + 1, end)) {
    if (Array.isArray(node) && node[0] === 'h3') {
      groups.push({ id: String(node[1].id), title: String(node[2]), entries: [] })
      continue
    }
    const match = marker(node)
    const group = groups.at(-1)
    if (match && group && Array.isArray(node)) {
      const [, , , ...rest] = node
      group.entries.push({
        number: match[1]!,
        title: match[2]!,
        value: [['p', {}, ...rest]],
      })
    } else {
      const content = group?.entries.at(-1)?.value ?? intro
      content.push(node)
    }
  }
  if (groups.flatMap((group) => group.entries).length !== 9) return
  return {
    id: String(section[1].id),
    rule: paragraph[2],
    groups,
    intro,
    article: { type: body.type, value: [...nodes.slice(0, start), ...nodes.slice(end)] },
  }
}
