import { removeDiacritics } from './removeDiacritics.ts'

const SEP = '\u0003'
const PROTECT_DOT = '\u0004'
const GUIL = '\u0005'
const GUIL_SPACE = '\u0006'
const ARABIC_LETTER = /[\u0621-\u064A\u0671-\u06D3]/

export function splitArabicVariants(raw: string): string[] {
  if (typeof raw !== 'string' || !raw) return []
  let s = removeDiacritics(raw).trim()
  if (!s) return []
  s = s
    .replace(/[\u200E\u200F\u0640\u0003-\u0006]/g, '') // Cf marks, tatwīl, sentinel collision
    .replace(/[\u2024-\u2026]/g, ' ') // ellipsis -> space
  const orig = s
  const numbered = /(?:^|\s)\p{Nd}+[.\-]/u.test(s)

  // 1. parentheticals: drop content (domain markers, cross-refs, qualifiers)
  s = s
    .replace(/\([^()]*\)/g, ' ')
    .replace(/\(را(?=[\s.]|$)/g, ' ') // truncated cross-ref opener
    .replace(/[()]/g, ' ')

  // 2. brackets: keep inner content, drop brackets
  s = s.replace(/[\[\]]/g, ' ')

  // 3. guillemets
  if (numbered) {
    s = s
      .replace(/«\s*\p{L}\s*»/gu, SEP) // enumerated single-letter labels
      .replace(/«\p{L}(?=\s)/gu, SEP) // open-guillemet orphan «ب فهرس
  }
  s = s.replace(/«([^»]*)»/g, ' ' + GUIL + '$1' + GUIL + ' ') // content -> space-padded sentinel
  if (numbered) s = s.replace(/\p{L}»/gu, SEP) // orphan ".ب»" AFTER wrap
  s = s.replace(/[«»]/g, ' ')

  // 3.5 neutralize whitespace inside sentinel spans (so separator rules can't fire inside)
  s = s.replace(
    new RegExp(GUIL + '([^' + GUIL + ']*)' + GUIL, 'g'),
    (_m: string, inner: string) => GUIL + inner.replace(/\s/g, GUIL_SPACE) + GUIL,
  )

  // 4. protect abbreviation dots (dot between two letters/digits)
  s = s.replace(/([\p{L}\p{N}])\.(?=[\p{L}\p{N}])/gu, '$1' + PROTECT_DOT)

  // 5. separators -> SEP
  s = s
    .replace(/[|;؛،,:/]+/g, SEP)
    .replace(/\s+-\s+/g, SEP)
    .replace(/(^|\s)(?:أو|او)(?=\s)/g, '$1' + SEP)

  // 6. remaining dots -> SEP; restore placeholders
  s = s
    .replace(/\./g, SEP)
    .replace(/\u0004/g, '.')
    .replace(/\u0006/g, ' ')
    .replace(/\u0005/g, '')

  // 7+8. split and cleanup
  const out: string[] = []
  const seen = new Set<string>()
  for (let p of s.split(SEP)) {
    p = p
      .replace(/^[\p{Nd}\s.,;؛،:/\-|()\[\]«»]+/u, '')
      .replace(/[\s.,;؛،:/\-|()\[\]«»]+$/u, '')
      .trim()
      .replace(/\s+/g, ' ')
    if (!p) continue
    if (orig !== p) {
      if (p === 'أو' || p === 'او') continue
      if (/^[\u0621-\u064A\u0671-\u06D3]$/.test(p)) continue
    }
    if (!ARABIC_LETTER.test(p)) continue
    if (seen.has(p)) continue
    seen.add(p)
    out.push(p)
  }
  return out
}
