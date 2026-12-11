import {
  ColorPaletteOutline,
  CreateOutline,
  DesktopOutline,
  DocumentTextOutline,
  DownloadOutline,
  GridOutline,
  LogOutOutline,
  MenuOutline,
  MoonOutline,
  PeopleOutline,
  SearchOutline,
  SettingsOutline,
  ShieldCheckmarkOutline,
  SpeedometerOutline,
  SunnyOutline,
  TrashOutline,
} from '@vicons/ionicons5'
import type { Component } from 'vue'

export const iconMap = {
  gauge: SpeedometerOutline,
  grid: GridOutline,
  users: PeopleOutline,
  shield: ShieldCheckmarkOutline,
  audit: DocumentTextOutline,
  settings: SettingsOutline,
  search: SearchOutline,
  logout: LogOutOutline,
  sun: SunnyOutline,
  moon: MoonOutline,
  desktop: DesktopOutline,
  menu: MenuOutline,
  edit: CreateOutline,
  trash: TrashOutline,
  download: DownloadOutline,
  palette: ColorPaletteOutline,
} satisfies Record<string, Component>

export type IconName = keyof typeof iconMap
