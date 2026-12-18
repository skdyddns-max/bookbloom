import type { Book } from '../types'
import { fmtDate } from '../utils'

export interface YearSummary {
  year: string
  doneCount: number
  totalPages: number
  bestStreak: number
  topCategories: Array<{ label: string; value: number }>
  topBooks: Book[]
}

const GREEN = '#6DBE8A'
const CREAM = '#FAF7F0'
const CORAL = '#F2845C'
const DARK = '#3A3A3A'

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = []
  let line = ''
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxWidth) {
      lines.push(line)
      line = ch
      if (lines.length === maxLines) {
        lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'
        return lines
      }
    } else {
      line += ch
    }
  }
  if (line) lines.push(line)
  return lines
}

/** 어절(공백) 단위로 줄바꿈 — 단어 중간 끊김 방지. 넘치면 …로 클램프 */
function wrapWords(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? line + ' ' + w : w
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = w
      if (lines.length === maxLines) {
        lines[maxLines - 1] = lines[maxLines - 1].replace(/.$/, '…')
        return lines
      }
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/** 완독 공유 카드(1080x1350)를 PNG dataURL로 생성. 표지는 CORS 문제로 텍스트 중심 디자인 */
export function makeShareCard(book: Book): string {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const font = (weight: number, size: number) =>
    `${weight} ${size}px Pretendard, "Pretendard Variable", sans-serif`

  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)

  // 상단 그린 밴드
  ctx.fillStyle = GREEN
  ctx.beginPath()
  ctx.roundRect(60, 60, W - 120, 120, 32)
  ctx.fill()
  ctx.fillStyle = CREAM
  ctx.font = font(700, 44)
  ctx.textAlign = 'center'
  ctx.fillText('📖 한 권을 다 읽었어요', W / 2, 136)

  // 제목 (마루부리 — 트렌드 부리체)
  ctx.fillStyle = DARK
  ctx.font = maru('MaruBuriBold', 72)
  const titleLines = wrapText(ctx, book.title, W - 200, 3)
  let y = 340
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y)
    y += 96
  }

  // 저자
  ctx.font = font(400, 44)
  ctx.fillStyle = '#6b6b6b'
  ctx.fillText(book.author, W / 2, y + 10)
  y += 110

  // 별점 (코랄 — 화면당 1곳)
  if (book.rating > 0) {
    ctx.font = font(400, 72)
    ctx.fillStyle = CORAL
    const full = Math.floor(book.rating)
    const half = book.rating % 1 >= 0.5
    ctx.fillText('★'.repeat(full) + (half ? '½' : ''), W / 2, y)
    y += 100
  }

  // 한줄평
  if (book.oneLine) {
    ctx.font = maru('MaruBuriSemiBold', 48)
    ctx.fillStyle = DARK
    const lines = wrapText(ctx, `“${book.oneLine}”`, W - 240, 4)
    y += 30
    for (const line of lines) {
      ctx.fillText(line, W / 2, y)
      y += 72
    }
  }

  // 하단 정보
  ctx.font = font(400, 36)
  ctx.fillStyle = '#8a8a8a'
  const period =
    book.startedAt && book.finishedAt
      ? `${fmtDate(book.startedAt)} ~ ${fmtDate(book.finishedAt)}`
      : fmtDate(book.finishedAt)
  ctx.fillText(period, W / 2, H - 180)
  if (book.totalPages > 0) {
    ctx.fillText(`${book.totalPages.toLocaleString()}쪽`, W / 2, H - 130)
  }

  ctx.font = font(700, 40)
  ctx.fillStyle = GREEN
  ctx.fillText('🌱 북바이브', W / 2, H - 78)
  ctx.font = font(400, 26)
  ctx.fillStyle = '#9a9a9a'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 42)

  return canvas.toDataURL('image/png')
}

/** 연간 독서 결산 카드(1080x1350) — 코랄은 완독 권수 1곳만 */
export function makeYearCard(s: YearSummary): string {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const font = (weight: number, size: number) =>
    `${weight} ${size}px Pretendard, "Pretendard Variable", sans-serif`

  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, W, H)
  ctx.textAlign = 'center'

  ctx.fillStyle = DARK
  ctx.font = maru('MaruBuriBold', 64)
  ctx.fillText(`${s.year}년 나의 독서 결산`, W / 2, 140)

  // 완독 권수 (코랄 1곳, 마루부리 숫자)
  ctx.fillStyle = CORAL
  ctx.font = maru('MaruBuriBold', 200)
  ctx.fillText(String(s.doneCount), W / 2, 400)
  ctx.fillStyle = DARK
  ctx.font = maru('MaruBuriSemiBold', 52)
  ctx.fillText('권을 읽었어요', W / 2, 480)

  // 보조 지표 2개
  ctx.fillStyle = GREEN
  ctx.beginPath()
  ctx.roundRect(90, 560, 430, 150, 24)
  ctx.roundRect(560, 560, 430, 150, 24)
  ctx.fill()
  ctx.fillStyle = CREAM
  ctx.font = font(800, 56)
  ctx.fillText(`${s.totalPages.toLocaleString()}쪽`, 305, 635)
  ctx.fillText(`${s.bestStreak}일`, 775, 635)
  ctx.font = font(500, 30)
  ctx.fillText('읽은 쪽수', 305, 685)
  ctx.fillText('최장 연속 기록', 775, 685)

  // 톱 카테고리
  let y = 810
  if (s.topCategories.length > 0) {
    ctx.fillStyle = DARK
    ctx.font = font(700, 40)
    ctx.fillText('많이 읽은 분야', W / 2, y)
    y += 60
    ctx.font = font(500, 36)
    ctx.fillStyle = '#6b6b6b'
    ctx.fillText(
      s.topCategories.slice(0, 3).map((c) => `${c.label} ${c.value}권`).join(' · '),
      W / 2,
      y,
    )
    y += 90
  }

  // 올해의 책 톱3
  if (s.topBooks.length > 0) {
    ctx.fillStyle = DARK
    ctx.font = font(700, 40)
    ctx.fillText('올해의 책', W / 2, y)
    y += 62
    ctx.font = font(500, 36)
    for (const b of s.topBooks.slice(0, 3)) {
      const t = b.title.length > 18 ? b.title.slice(0, 18) + '…' : b.title
      ctx.fillStyle = '#6b6b6b'
      ctx.fillText(`${t}${b.rating > 0 ? `  ★${b.rating}` : ''}`, W / 2, y)
      y += 56
    }
  }

  ctx.font = font(700, 40)
  ctx.fillStyle = GREEN
  ctx.fillText('🌱 북바이브', W / 2, H - 78)
  ctx.font = font(400, 26)
  ctx.fillStyle = '#9a9a9a'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 42)

  return canvas.toDataURL('image/png')
}

export interface PersonaCardData {
  mark: string
  name: string
  tagline: string
  line: string
  traits: string[]
  stats: { doneCount: number; topGenre: string; bestStreak: number; quotes: number }
}

/** 리딩 페르소나 카드(1080x1350) — 페이퍼 에디션 톤, 인스타 공유용 */
export function makePersonaCard(p: PersonaCardData): string {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'

  // 웜 종이 + 미묘한 그린 글로우
  ctx.fillStyle = '#FAF6EC'
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, 300, 0, W / 2, 300, 620)
  glow.addColorStop(0, 'rgba(78,156,111,0.10)')
  glow.addColorStop(1, 'rgba(78,156,111,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // 상단 라벨
  ctx.font = paper(600, 26)
  ctx.fillStyle = '#A79E8D'
  ctx.save()
  ctx.letterSpacing = '10px'
  ctx.fillText('나의 리딩 페르소나', W / 2, 150)
  ctx.restore()

  // 마크
  ctx.font = '120px "Apple Color Emoji", sans-serif'
  ctx.fillText(p.mark, W / 2, 320)

  // 이름 (마루부리)
  ctx.fillStyle = '#211D16'
  ctx.font = maru('MaruBuriBold', 78)
  const nameLines = wrapText(ctx, p.name, W - 200, 2)
  let y = 430
  for (const l of nameLines) {
    ctx.fillText(l, W / 2, y)
    y += 96
  }

  // 태그라인
  ctx.font = sans(500, 38)
  ctx.fillStyle = '#6f6858'
  ctx.fillText(p.tagline, W / 2, y + 6)
  y += 90

  // 결 문장 (인용 톤)
  ctx.strokeStyle = '#4E9C6F'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(W / 2 - 44, y + 8)
  ctx.lineTo(W / 2 + 44, y + 8)
  ctx.stroke()
  y += 70
  ctx.font = maru('MaruBuriSemiBold', 46)
  ctx.fillStyle = '#2c3f33'
  const quoteLines = wrapWords(ctx, p.line, W - 200, 3)
  for (const l of quoteLines) {
    ctx.fillText(l, W / 2, y)
    y += 66
  }
  y += 34

  // 성향 칩
  if (p.traits.length) {
    ctx.font = sans(600, 32)
    const gap = 26
    const padX = 34
    const hgt = 66
    const widths = p.traits.map((t) => ctx.measureText(t).width + padX * 2)
    const totalW = widths.reduce((s, w) => s + w, 0) + gap * (p.traits.length - 1)
    let x = (W - totalW) / 2
    for (let i = 0; i < p.traits.length; i++) {
      const w = widths[i]
      ctx.fillStyle = 'rgba(78,156,111,0.12)'
      ctx.beginPath()
      ctx.roundRect(x, y, w, hgt, hgt / 2)
      ctx.fill()
      ctx.fillStyle = '#3d7a55'
      ctx.fillText(p.traits[i], x + w / 2, y + 44)
      x += w + gap
    }
    y += hgt
  }
  y += 70

  // 지표 4칸
  const stats: Array<[string, string]> = [
    [String(p.stats.doneCount), '완독'],
    [p.stats.topGenre, '최애 분야'],
    [`${p.stats.bestStreak}일`, '최장 연속'],
    [String(p.stats.quotes), '모은 문장'],
  ]
  ctx.strokeStyle = '#e6ddcb'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(80, y)
  ctx.lineTo(W - 80, y)
  ctx.stroke()
  y += 70
  const colW = (W - 160) / 4
  for (let i = 0; i < stats.length; i++) {
    const cx = 80 + colW * i + colW / 2
    ctx.fillStyle = '#211D16'
    ctx.font = maru('MaruBuriBold', stats[i][0].length > 4 ? 34 : 52)
    ctx.fillText(stats[i][0], cx, y)
    ctx.font = sans(500, 26)
    ctx.fillStyle = '#9a9184'
    ctx.fillText(stats[i][1], cx, y + 44)
  }

  // 푸터
  ctx.font = sans(700, 38)
  ctx.fillStyle = '#4E9C6F'
  ctx.fillText('🌱 북바이브', W / 2, H - 78)
  ctx.font = sans(400, 26)
  ctx.fillStyle = '#9a9a9a'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 42)

  return canvas.toDataURL('image/png')
}

import type { MonthReview } from './monthly'

/** 월간 결산 공유 카드(1080x1350) — 딥그린, 스토리 마지막 장과 동일 톤 */
export function makeMonthlyCard(r: MonthReview): string {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#1E3329')
  bg.addColorStop(1, '#16281F')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, 300, 0, W / 2, 300, 640)
  glow.addColorStop(0, 'rgba(109,190,138,0.26)')
  glow.addColorStop(1, 'rgba(109,190,138,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  ctx.font = paper(600, 26)
  ctx.fillStyle = 'rgba(247,244,236,0.7)'
  ctx.save()
  ctx.letterSpacing = '10px'
  ctx.fillText('나의 독서 결산', W / 2, 150)
  ctx.restore()

  ctx.fillStyle = '#F7F4EC'
  ctx.font = maru('MaruBuriBold', 76)
  ctx.fillText(r.label, W / 2, 260)

  // 쪽수 크게
  ctx.fillStyle = '#6DBE8A'
  ctx.font = maru('MaruBuriBold', 190)
  ctx.fillText(r.pages.toLocaleString(), W / 2, 500)
  ctx.fillStyle = 'rgba(247,244,236,0.9)'
  ctx.font = maru('MaruBuriSemiBold', 46)
  ctx.fillText('쪽을 걸었어요', W / 2, 570)

  // 지표 3칸
  const stats: Array<[string, string]> = [
    [`${r.daysRead}일`, '책과 보낸 날'],
    [`${r.doneBooks.length}권`, '완독'],
    [`${r.quotes}개`, '모은 밑줄'],
  ]
  const colW = (W - 180) / 3
  let y = 700
  for (let i = 0; i < stats.length; i++) {
    const cx = 90 + colW * i + colW / 2
    ctx.fillStyle = '#F7F4EC'
    ctx.font = maru('MaruBuriBold', 54)
    ctx.fillText(stats[i][0], cx, y)
    ctx.font = sans(500, 26)
    ctx.fillStyle = 'rgba(247,244,236,0.55)'
    ctx.fillText(stats[i][1], cx, y + 44)
  }
  y += 130

  // 가장 오래 머문 책
  if (r.topBook) {
    ctx.strokeStyle = 'rgba(109,190,138,0.6)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(W / 2 - 40, y)
    ctx.lineTo(W / 2 + 40, y)
    ctx.stroke()
    y += 64
    ctx.font = sans(600, 28)
    ctx.fillStyle = 'rgba(247,244,236,0.6)'
    ctx.fillText('가장 오래 머문 책', W / 2, y)
    y += 62
    ctx.font = maru('MaruBuriSemiBold', 46)
    ctx.fillStyle = '#F7F4EC'
    const t = r.topBook.title.length > 16 ? r.topBook.title.slice(0, 16) + '…' : r.topBook.title
    ctx.fillText(`『${t}』`, W / 2, y)
    y += 56
  }

  // 이달의 밑줄
  if (r.bestQuote && y < H - 320) {
    y += 30
    ctx.font = maru('MaruBuriSemiBold', 36)
    ctx.fillStyle = 'rgba(247,244,236,0.85)'
    const lines = wrapWords(ctx, `“${r.bestQuote.quote}”`, W - 260, 3)
    for (const l of lines) {
      ctx.fillText(l, W / 2, y)
      y += 54
    }
  }

  ctx.font = sans(700, 34)
  ctx.fillStyle = '#6DBE8A'
  ctx.fillText('🌱 북바이브', W / 2, H - 78)
  ctx.font = sans(400, 26)
  ctx.fillStyle = 'rgba(247,244,236,0.45)'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 42)
  return canvas.toDataURL('image/png')
}

export interface WeeklyItem { quote: string; title: string }

/** 이번 주 밑줄 회고 카드(1080x1080) — 이번 주 모은 문장 모음 */
export function makeWeeklyCard(range: string, items: WeeklyItem[]): string {
  const W = 1080
  const H = 1080
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#FAF6EC'
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W * 0.85, 90, 0, W * 0.85, 90, 620)
  glow.addColorStop(0, 'rgba(224,122,85,0.10)')
  glow.addColorStop(1, 'rgba(224,122,85,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  ctx.textAlign = 'left'
  ctx.font = paper(600, 24)
  ctx.fillStyle = '#A79E8D'
  ctx.save()
  ctx.letterSpacing = '8px'
  ctx.fillText('이번 주 밑줄', 90, 130)
  ctx.restore()
  ctx.font = sans(500, 28)
  ctx.fillStyle = '#9a9184'
  ctx.fillText(range, 90, 176)

  const shown = items.slice(0, 4)
  const blockH = (H - 320) / Math.max(shown.length, 1)
  let y = 280
  for (const it of shown) {
    ctx.fillStyle = '#4E9C6F'
    ctx.fillRect(90, y - 34, 6, 44)
    ctx.font = maru('MaruBuriSemiBold', it.quote.length > 44 ? 34 : 40)
    ctx.fillStyle = '#2c2419'
    const lines = wrapWords(ctx, it.quote, W - 220, 3)
    let ly = y
    for (const l of lines) {
      ctx.fillText(l, 116, ly)
      ly += (it.quote.length > 44 ? 46 : 54)
    }
    ctx.font = sans(500, 24)
    ctx.fillStyle = '#a49a89'
    ctx.fillText(`— 『${it.title}』`, 116, ly + 6)
    y += blockH
  }

  ctx.textAlign = 'center'
  ctx.font = sans(700, 32)
  ctx.fillStyle = '#4E9C6F'
  ctx.fillText('🌱 북바이브', W / 2, H - 66)
  ctx.font = sans(400, 24)
  ctx.fillStyle = '#9a9a9a'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 34)
  return canvas.toDataURL('image/png')
}

/** 결 챌린지 완주 카드(1080x1350) */
export function makeChallengeCard(c: {
  emoji: string; title: string; cheer: string; valueLabel: string
}): string {
  const W = 1080
  const H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#1E3329')
  bg.addColorStop(1, '#16281F')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W / 2, 380, 0, W / 2, 380, 620)
  glow.addColorStop(0, 'rgba(109,190,138,0.30)')
  glow.addColorStop(1, 'rgba(109,190,138,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  ctx.font = paper(600, 26)
  ctx.fillStyle = 'rgba(247,244,236,0.7)'
  ctx.save()
  ctx.letterSpacing = '10px'
  ctx.fillText('북바이브 챌린지 완주', W / 2, 200)
  ctx.restore()

  ctx.font = '150px "Apple Color Emoji", sans-serif'
  ctx.fillText(c.emoji, W / 2, 420)

  ctx.fillStyle = '#F7F4EC'
  ctx.font = maru('MaruBuriBold', 62)
  const titleLines = wrapWords(ctx, c.title, W - 200, 2)
  let y = 560
  for (const l of titleLines) {
    ctx.fillText(l, W / 2, y)
    y += 82
  }

  ctx.strokeStyle = '#6DBE8A'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(W / 2 - 44, y + 4)
  ctx.lineTo(W / 2 + 44, y + 4)
  ctx.stroke()
  y += 74

  ctx.font = maru('MaruBuriSemiBold', 44)
  ctx.fillStyle = 'rgba(247,244,236,0.92)'
  const cheerLines = wrapWords(ctx, c.cheer, W - 240, 3)
  for (const l of cheerLines) {
    ctx.fillText(l, W / 2, y)
    y += 64
  }

  ctx.font = sans(700, 40)
  ctx.fillStyle = '#6DBE8A'
  ctx.fillText(c.valueLabel, W / 2, y + 60)

  ctx.font = sans(700, 34)
  ctx.fillStyle = '#6DBE8A'
  ctx.fillText('🌱 북바이브', W / 2, H - 78)
  ctx.font = sans(400, 26)
  ctx.fillStyle = 'rgba(247,244,236,0.45)'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 42)
  return canvas.toDataURL('image/png')
}

export type QuoteStyle = 'forest' | 'light' | 'mesh'

export const QUOTE_STYLES: Array<{ key: QuoteStyle; label: string }> = [
  { key: 'forest', label: '딥그린' },
  { key: 'light', label: '라이트' },
  { key: 'mesh', label: '메시' },
]

const serif = (w: number, s: number) => `${w} ${s}px "Noto Serif KR", Pretendard, serif`
const sans = (w: number, s: number) => `${w} ${s}px Pretendard, "Pretendard Variable", sans-serif`
// 2026 트렌드 폰트 — 마루부리(네이버, 굵기별 패밀리명)·페이퍼로지(9굵기)
const maru = (fam: 'MaruBuri' | 'MaruBuriSemiBold' | 'MaruBuriBold', s: number) =>
  `400 ${s}px ${fam}, "Noto Serif KR", serif`
const paper = (w: number, s: number) => `${w} ${s}px Paperlogy, Pretendard, sans-serif`

/** 카드 생성 전에 호출 — 캔버스는 로드된 폰트만 그릴 수 있어서 웹폰트를 미리 당겨온다 */
export async function ensureCardFonts(): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load('400 56px MaruBuri'),
      document.fonts.load('400 56px MaruBuriSemiBold'),
      document.fonts.load('400 56px MaruBuriBold'),
      document.fonts.load('800 56px Paperlogy'),
      document.fonts.load('600 56px Paperlogy'),
      document.fonts.load('900 56px "Noto Serif KR"'),
    ])
  } catch {
    // 네트워크 실패 시 폴백 폰트로 진행
  }
}

/** 단어·문장부호 단위(토큰)로 나눈 뒤 줄 수를 구해 균형 배치 — 단어 중간 끊김·고아 줄 방지 */
function wrapQuote(ctx: CanvasRenderingContext2D, quote: string, maxW: number): string[] {
  const result: string[] = []
  for (const seg of quote.split('\n')) {
    if (!seg) {
      result.push('')
      continue
    }
    // 토큰화: 공백/문장부호 뒤에서 끊어 붙임 (예: "투쟁한다." 를 한 덩어리로)
    let tokens: string[] = []
    let t = ''
    for (const ch of seg) {
      t += ch
      if (ch === ' ' || '.!?,'.includes(ch)) {
        tokens.push(t)
        t = ''
      }
    }
    if (t) tokens.push(t)
    // 한 토큰이 너무 길면(공백 없는 긴 어절) 글자 단위로 쪼갬
    tokens = tokens.flatMap((tk) => {
      if (ctx.measureText(tk).width <= maxW) return [tk]
      const parts: string[] = []
      let p = ''
      for (const ch of tk) {
        if (ctx.measureText(p + ch).width > maxW) {
          parts.push(p)
          p = ch
        } else p += ch
      }
      if (p) parts.push(p)
      return parts
    })

    // 그리디로 줄 수 산정
    let n = 1
    let g = ''
    for (const tk of tokens) {
      if (g && ctx.measureText(g + tk).width > maxW) {
        n++
        g = tk
      } else g += tk
    }
    if (n <= 1) {
      result.push(seg.trim())
      continue
    }
    // 균형 배치: 목표 폭(전체/줄수)까지 채우고 넘기기
    const target = ctx.measureText(seg).width / n
    const lines: string[] = []
    let line = ''
    for (const tk of tokens) {
      const over = line && ctx.measureText(line + tk).width > maxW
      const balanced = line && lines.length < n - 1 && ctx.measureText(line).width >= target
      if (over || balanced) {
        lines.push(line.trim())
        line = tk
      } else line += tk
    }
    if (line.trim()) lines.push(line.trim())
    result.push(...lines)
  }
  if (result.length > 9) {
    const clamped = result.slice(0, 9)
    clamped[8] = clamped[8].slice(0, -1) + '…'
    return clamped
  }
  return result
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** 문장 수집 카드(1080x1080) — 3가지 스타일 중 선택 */
export function makeQuoteCard(
  book: Pick<Book, 'title' | 'author'>,
  quote: string,
  style: QuoteStyle = 'forest',
): string {
  const W = 1080
  const H = 1080
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.textAlign = 'center'

  const size = quote.length > 120 ? 40 : quote.length > 60 ? 48 : 56

  if (style === 'light') {
    // 웜 종이 + 페이퍼로지 (앱 페이퍼 에디션과 동일 톤)
    ctx.fillStyle = '#FAF6EC'
    ctx.fillRect(0, 0, W, H)
    ctx.font = paper(600, 22)
    ctx.fillStyle = '#A79E8D'
    ctx.save()
    ctx.letterSpacing = '8px'
    ctx.fillText('BOOKVIBE', W / 2, 150)
    ctx.restore()

    ctx.font = paper(800, size + 4)
    ctx.fillStyle = '#211D16'
    const lines = wrapQuote(ctx, quote, W - 220)
    const lh = (size + 6) * 1.5
    let y = H / 2 - ((lines.length - 1) * lh) / 2
    for (const l of lines) {
      ctx.fillText(l, W / 2, y)
      y += lh
    }
    ctx.strokeStyle = '#211D16'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(W / 2 - 40, y + 6)
    ctx.lineTo(W / 2 + 40, y + 6)
    ctx.stroke()
    ctx.font = sans(500, 30)
    ctx.fillStyle = '#8a8175'
    ctx.fillText(`${book.author ? book.author + ' ' : ''}『${book.title}』`, W / 2, y + 66)
    ctx.font = sans(800, 28)
    ctx.fillStyle = '#4E9C6F'
    ctx.fillText('🌱 북바이브 · skdyddns-max.github.io/bookbloom', W / 2, H - 70)
    return canvas.toDataURL('image/png')
  }

  if (style === 'mesh') {
    // 파스텔 메시 그라디언트 + 유리 카드 (2025 트렌드)
    ctx.fillStyle = '#FBF7EE'
    ctx.fillRect(0, 0, W, H)
    const blob = (cx: number, cy: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, color)
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }
    blob(W * 0.18, H * 0.2, 560, 'rgba(189,233,206,0.9)')
    blob(W * 0.85, H * 0.14, 540, 'rgba(255,225,201,0.9)')
    blob(W * 0.82, H * 0.85, 540, 'rgba(207,224,255,0.85)')
    blob(W * 0.2, H * 0.88, 560, 'rgba(243,230,184,0.85)')

    // 유리 카드
    ctx.save()
    roundRectPath(ctx, 90, 150, W - 180, H - 300, 44)
    ctx.shadowColor = 'rgba(80,90,70,0.18)'
    ctx.shadowBlur = 60
    ctx.shadowOffsetY = 30
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fill()
    ctx.restore()
    ctx.save()
    roundRectPath(ctx, 90, 150, W - 180, H - 300, 44)
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()

    ctx.fillStyle = '#4E9C6F'
    ctx.font = maru('MaruBuriBold', 130)
    ctx.fillText('“', W / 2, 350)
    ctx.font = maru('MaruBuriBold', size)
    ctx.fillStyle = '#243B2E'
    const lines = wrapQuote(ctx, quote, W - 320)
    const lh = size * 1.55
    let y = H / 2 - ((lines.length - 1) * lh) / 2 + 30
    for (const l of lines) {
      ctx.fillText(l, W / 2, y)
      y += lh
    }
    ctx.font = sans(600, 30)
    ctx.fillStyle = '#5c6b5f'
    ctx.fillText(`${book.author ? book.author + ' ' : ''}『${book.title}』`, W / 2, y + 40)
    ctx.font = sans(800, 27)
    ctx.fillStyle = '#4E9C6F'
    ctx.fillText('🌱 북바이브', W / 2, y + 88)
    return canvas.toDataURL('image/png')
  }

  // forest (기본) — 딥 포레스트
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#1E3329')
  bg.addColorStop(1, '#16281F')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  const glow = ctx.createRadialGradient(W * 0.85, -50, 0, W * 0.85, -50, 700)
  glow.addColorStop(0, 'rgba(109,190,138,0.28)')
  glow.addColorStop(1, 'rgba(109,190,138,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#6DBE8A'
  ctx.font = maru('MaruBuriBold', 160)
  ctx.fillText('“', W / 2, 230)
  ctx.font = maru('MaruBuriSemiBold', size)
  ctx.fillStyle = '#F7F4EC'
  const lines = wrapQuote(ctx, quote, W - 260)
  const lh = size * 1.65
  let y = H / 2 - ((lines.length - 1) * lh) / 2 + 40
  for (const l of lines) {
    ctx.fillText(l, W / 2, y)
    y += lh
  }
  ctx.font = sans(700, 34)
  ctx.fillStyle = 'rgba(247,244,236,0.85)'
  ctx.fillText(`『${book.title}』`, W / 2, H - 170)
  if (book.author) {
    ctx.font = sans(400, 28)
    ctx.fillStyle = 'rgba(247,244,236,0.55)'
    ctx.fillText(book.author, W / 2, H - 125)
  }
  ctx.font = sans(700, 28)
  ctx.fillStyle = '#6DBE8A'
  ctx.fillText('🌱 북바이브', W / 2, H - 72)
  ctx.font = sans(400, 24)
  ctx.fillStyle = 'rgba(247,244,236,0.45)'
  ctx.fillText('skdyddns-max.github.io/bookbloom', W / 2, H - 40)
  return canvas.toDataURL('image/png')
}
