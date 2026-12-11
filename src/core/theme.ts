import type { GlobalThemeOverrides } from 'naive-ui'

export const primaryPresets = [
  { id: 'celadon', label: '清泉', hex: '#12B5A0' },
  { id: 'sea', label: '晴空', hex: '#3B82C4' },
  { id: 'copper', label: '暖杏', hex: '#E08A4F' },
  { id: 'plum', label: '藤紫', hex: '#8B6BB8' },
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
  const paper = dark ? '#17211E' : '#FFFFFF'
  const body = dark ? '#0F1614' : '#F4F8F7'
  const text = dark ? '#E7F3EF' : '#17302B'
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
      borderColor: dark ? 'rgba(231,243,239,0.12)' : 'rgba(23,72,62,0.10)',
      dividerColor: dark ? 'rgba(231,243,239,0.08)' : 'rgba(23,72,62,0.08)',
      textColor1: text,
      textColor2: dark ? '#C5D6D0' : '#4E655E',
      textColor3: dark ? '#93A8A0' : '#7D948C',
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
