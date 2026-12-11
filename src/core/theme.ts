import type { GlobalThemeOverrides } from 'naive-ui'

export const primaryPresets = [
  { id: 'celadon', label: '青瓷', hex: '#1F7A66' },
  { id: 'sea', label: '海青', hex: '#0F6E8C' },
  { id: 'copper', label: '赤铜', hex: '#C46A3A' },
  { id: 'plum', label: '梅紫', hex: '#7A4E78' },
] as const

export type PrimaryId = (typeof primaryPresets)[number]['id']
export type Appearance = 'light' | 'dark' | 'system'
export type NavMode = 'rail' | 'classic' | 'top'

export function primaryHex(id: PrimaryId) {
  return primaryPresets.find((item) => item.id === id)?.hex ?? primaryPresets[0].hex
}

function rgb(hex: string) {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((start) => Number.parseInt(value.slice(start, start + 2), 16))
}

function mix(from: string, to: string, weight: number) {
  const left = rgb(from)
  const right = rgb(to)
  return `#${left
    .map((channel, index) => Math.round(channel + (right[index] - channel) * weight).toString(16).padStart(2, '0'))
    .join('')}`
}

export function themeOverrides(hex: string, dark: boolean): GlobalThemeOverrides {
  const paper = dark ? '#171E19' : '#FFFDF8'
  const body = dark ? '#101410' : '#F3EFE6'
  const text = dark ? '#E7E4DC' : '#1C1915'
  return {
    common: {
      primaryColor: hex,
      primaryColorHover: mix(hex, '#ffffff', 0.16),
      primaryColorPressed: mix(hex, '#000000', 0.14),
      primaryColorSuppl: mix(hex, '#ffffff', 0.28),
      bodyColor: body,
      cardColor: paper,
      modalColor: paper,
      popoverColor: paper,
      tableColor: paper,
      inputColor: dark ? '#121814' : '#FFFCF7',
      borderColor: dark ? 'rgba(231,228,220,0.14)' : 'rgba(28,25,21,0.10)',
      dividerColor: dark ? 'rgba(231,228,220,0.10)' : 'rgba(28,25,21,0.08)',
      textColor1: text,
      textColor2: dark ? '#C4BEB4' : '#5E584F',
      textColor3: dark ? '#9A948A' : '#8A8176',
      borderRadius: '10px',
      fontFamily: '"Instrument Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif',
    },
  }
}

export function applyTheme(dark: boolean, hex: string) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.style.setProperty('--qa-primary', hex)
  const [r, g, b] = rgb(hex)
  root.style.setProperty('--qa-primary-soft', `rgba(${r}, ${g}, ${b}, ${dark ? 0.24 : 0.12})`)
}
