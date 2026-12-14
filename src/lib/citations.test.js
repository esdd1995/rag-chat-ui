import { describe, expect, it } from 'vitest'
import { displayName, fileType, matchScore, splitCitations } from './citations.js'

const sources = [{ number: 1, source: 'a.pdf' }, { number: 2, source: 'b.docx' }]

describe('splitCitations', () => {
  it('splits text and single citations', () => {
    expect(splitCitations('Yes [1].', sources)).toEqual([
      { text: 'Yes ' }, { cite: 1, source: sources[0] }, { text: '.' },
    ])
  })

  it('expands grouped citations', () => {
    const parts = splitCitations('Both [1, 2]', sources)
    expect(parts.filter((p) => p.cite).map((p) => p.cite)).toEqual([1, 2])
  })

  it('leaves unknown numbers as plain text', () => {
    expect(splitCitations('Hmm [7]', sources)).toEqual([{ text: 'Hmm ' }, { text: '[7]' }])
  })

  it('handles empty answers', () => {
    expect(splitCitations(null, sources)).toEqual([])
  })
})

describe('file names', () => {
  it('turns file names into readable titles', () => {
    expect(displayName('Tallowmere_Sick_Leave_Policy.docx')).toBe('Tallowmere Sick Leave Policy')
    expect(fileType('report.PDF')).toBe('pdf')
  })
})

describe('matchScore', () => {
  it('maps cosine distance to a 0-100 score', () => {
    expect(matchScore(0.25)).toBe(75)
    expect(matchScore(1.4)).toBe(0)
  })
})
