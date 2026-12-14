// Split a model answer into text and citation pieces.
//
//   "Tell your manager [1, 2]."  ->
//   [{ text: 'Tell your manager ' }, { cite: 1, source }, { cite: 2, source }, { text: '.' }]
//
// A number with no matching source (models do hallucinate those) stays plain text.
const CITATION = /\[(\d+(?:\s*,\s*\d+)*)\]/g

export function splitCitations(answer, sources = []) {
  if (!answer) return []
  const parts = []
  let last = 0
  for (const match of answer.matchAll(CITATION)) {
    if (match.index > last) parts.push({ text: answer.slice(last, match.index) })
    for (const n of match[1].split(',').map(Number)) {
      const source = sources.find((s) => s.number === n)
      parts.push(source ? { cite: n, source } : { text: `[${n}]` })
    }
    last = match.index + match[0].length
  }
  if (last < answer.length) parts.push({ text: answer.slice(last) })
  return parts
}

// "Tallowmere_Sick_Leave_Policy.docx" -> "Tallowmere Sick Leave Policy"
export const displayName = (file) => file.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim()

// File type badge, e.g. "docx"
export const fileType = (file) => (file.includes('.') ? file.split('.').pop().toLowerCase() : '')

// "handbook.docx > Leave > Sick leave"
export const location = (s) => (s.section ? `${s.source} > ${s.section}` : s.source)

// Cosine distance 0..1+ shown as a 0..100 "match" score. Purely cosmetic.
export const matchScore = (distance) => Math.round(Math.max(0, 1 - distance) * 100)
