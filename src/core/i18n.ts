export type AppLocale = 'zh-CN' | 'en-US'

export const localeChoices = [
  { id: 'zh-CN', label: '中文', short: '中文' },
  { id: 'en-US', label: 'English', short: 'EN' },
] as const

const zh = {
  locale: { label: '界面语言' },
  boot: { opening: '正在打开工作台' },
  brand: { subtitle: '后台管理' },
  shell: {
    openMenu: '打开菜单',
    expandNav: '展开导航',
    collapseNav: '收起导航',
    search: '搜索功能',
    refreshPage: '刷新当前页',
    fullscreen: '切换全屏',
    lock: '锁屏',
    openInbox: '打开消息',
    settings: '界面设置',
    theme: '切换明暗',
    profile: '个人中心',
    preferences: '界面偏好',
    logout: '退出登录',
    userInitial: '用',
    home: '回到概览',
    collapseMenu: '收起菜单',
    expandMenu: '展开菜单',
  },
  drawer: { title: '界面设置', openFull: '打开完整偏好' },
  login: {
    kicker: 'QADMIN · 后台管理',
    headline: '把一天的运营，放回同一张桌子上。',
    points: {
      roles: '角色决定能看见什么',
      rolesBody: '菜单和按钮使用同一组权限码。',
      nav: '导航可以按习惯换',
      navBody: '双轨、侧栏和顶栏随时切换。',
      local: '先在本地把流程走通',
      localBody: '演示数据留在这台浏览器，接口准备好后再切换。',
    },
    version: '版本 {version}',
    title: '进入工作台',
    hint: '使用已有账号登录。演示环境可以直接填入下面的账号。',
    account: '账号',
    password: '密码',
    submit: '登录',
    roles: { admin: '管理员', operator: '运营', viewer: '访客' },
    access: { admin: '全部功能', operator: '工单处理，客户与公告只读', viewer: '概览、工作台和消息' },
  },
  lock: { title: '屏幕已锁定', hint: '{name}，输入密码后继续。', password: '密码', unlock: '解锁' },
  palette: {
    label: '搜索功能',
    placeholder: '搜索页面、说明或路径',
    empty: '没有匹配的功能',
    hint: '↑↓ 选择 · Enter 打开 · Esc 关闭',
  },
  tabs: { close: '关闭页签', refresh: '刷新', closeOne: '关闭', closeOthers: '关闭其他', closeAll: '关闭全部' },
  routes: { login: '登录', forbidden: '无权访问', 'not-found': '页面不存在' },
  exceptions: {
    forbiddenTitle: '这个页面不在当前角色里',
    forbiddenBody: '换一个账号，或让管理员把对应权限加到角色上。',
    notFoundTitle: '没有这个页面',
    notFoundBody: '地址可能写错了，或者这个功能还没有登记到模块表。',
    back: '返回工作台',
  },
  appearance: { heading: '外观', light: '浅色', dark: '深色', system: '跟随系统' },
  layout: {
    heading: '导航',
    rail: '双轨',
    classic: '侧栏',
    top: '顶栏',
    tips: {
      rail: '窄轨选模块，旁边列页面',
      classic: '分组放在同一条侧栏里',
      top: '页面链接放在顶部',
    },
  },
  colors: { celadon: '清泉', sea: '晴空', copper: '暖杏', plum: '藤紫' },
  preferences: {
    title: '界面偏好',
    description: '这些选择保存在当前浏览器，不影响其他成员。',
    language: '语言',
    languageHint: '切换登录页和外框的语言。业务页面仍使用中文。',
    tabs: '页签',
    tabsLabel: '显示页签',
    tabsHint: '记住打开过的页面，固定页不能关闭。',
    compact: '紧凑表格',
    compactHint: '用户、角色和日志使用更小的行高。',
    watermark: '水印',
    watermarkLabel: '内容水印',
    watermarkHint: '用当前姓名铺在页面上，不挡住点击。',
    demoTitle: '演示数据',
    demoBody: '用户、角色和日志的改动都在本地。恢复后会回到初始名单。',
    demoAction: '恢复初始数据',
    version: '版本 {version}',
    resetTitle: '恢复演示数据',
    resetBody: '会清除这台浏览器里改过的用户、角色和日志，然后重新载入。',
    resetConfirm: '恢复',
    resetCancel: '取消',
    resetUnavailable: '当前连接的是真实接口，没有本地演示数据可恢复。',
  },
  errors: {
    credentials: '账号或密码不正确，或该账号已停用。',
    expired: '登录已失效，请重新登录。',
    retry: '操作未完成，请稍后重试。',
  },
  nav: {
    groups: {
      workspace: { label: '工作空间', short: '工作' },
      business: { label: '业务', short: '业务' },
      trade: { label: '交易', short: '交易' },
      content: { label: '内容', short: '内容' },
      org: { label: '组织', short: '组织' },
      system: { label: '系统', short: '系统' },
      account: { label: '个人', short: '个人' },
    },
    modules: {
      overview: '运营概览',
      workspace: '个人工作台',
      inbox: '消息',
      customers: '客户档案',
      contacts: '联系人',
      follows: '跟进记录',
      contracts: '合同',
      tickets: '服务工单',
      products: '产品',
      orders: '订单',
      payments: '收款',
      notices: '通知公告',
      articles: '文章',
      banners: '轮播',
      files: '文件登记',
      departments: '部门组织',
      positions: '岗位',
      staff: '员工档案',
      users: '用户管理',
      roles: '角色权限',
      dicts: '数据字典',
      settings: '系统参数',
      jobs: '定时任务',
      menus: '菜单',
      audit: '操作日志',
      loginLogs: '登录日志',
      profile: '个人中心',
      preferences: '界面偏好',
    },
  },
}

type Copy = {
  [K in keyof typeof zh]: (typeof zh)[K] extends string ? string : CopyOf<(typeof zh)[K]>
}
type CopyOf<T> = { [K in keyof T]: T[K] extends string ? string : CopyOf<T[K]> }

const en: Copy = {
  locale: { label: 'Language' },
  boot: { opening: 'Opening the workspace' },
  brand: { subtitle: 'Admin' },
  shell: {
    openMenu: 'Open menu',
    expandNav: 'Expand navigation',
    collapseNav: 'Collapse navigation',
    search: 'Search features',
    refreshPage: 'Refresh this page',
    fullscreen: 'Toggle full screen',
    lock: 'Lock screen',
    openInbox: 'Open inbox',
    settings: 'Interface settings',
    theme: 'Toggle theme',
    profile: 'Profile',
    preferences: 'Preferences',
    logout: 'Sign out',
    userInitial: 'U',
    home: 'Back to overview',
    collapseMenu: 'Collapse menu',
    expandMenu: 'Expand menu',
  },
  drawer: { title: 'Interface settings', openFull: 'Open full preferences' },
  login: {
    kicker: 'QADMIN · Admin',
    headline: 'Put the day\'s operations back on one desk.',
    points: {
      roles: 'Roles decide what you can see',
      rolesBody: 'Menus and buttons share the same permission codes.',
      nav: 'Navigation can follow your habit',
      navBody: 'Switch among dual rail, sidebar, and top bar at any time.',
      local: 'Walk through the flow locally first',
      localBody: 'Demo data stays in this browser until the API is ready.',
    },
    version: 'Version {version}',
    title: 'Enter the workspace',
    hint: 'Sign in with an existing account. In the demo, use one of the accounts below.',
    account: 'Account',
    password: 'Password',
    submit: 'Sign in',
    roles: { admin: 'Admin', operator: 'Operations', viewer: 'Guest' },
    access: {
      admin: 'Every feature',
      operator: 'Handle tickets. Customers and notices are read-only',
      viewer: 'Overview, workspace, and inbox',
    },
  },
  lock: { title: 'Screen locked', hint: '{name}, enter the password to continue.', password: 'Password', unlock: 'Unlock' },
  palette: {
    label: 'Search features',
    placeholder: 'Search pages, descriptions, or paths',
    empty: 'No matching features',
    hint: '↑↓ Move · Enter Open · Esc Close',
  },
  tabs: { close: 'Close tab', refresh: 'Refresh', closeOne: 'Close', closeOthers: 'Close others', closeAll: 'Close all' },
  routes: { login: 'Sign in', forbidden: 'Access denied', 'not-found': 'Page not found' },
  exceptions: {
    forbiddenTitle: 'This page is outside the current role',
    forbiddenBody: 'Switch accounts, or ask an administrator to add the permission.',
    notFoundTitle: 'This page does not exist',
    notFoundBody: 'The address may be wrong, or the page is not registered.',
    back: 'Back to workspace',
  },
  appearance: { heading: 'Appearance', light: 'Light', dark: 'Dark', system: 'Follow system' },
  layout: {
    heading: 'Navigation',
    rail: 'Dual rail',
    classic: 'Sidebar',
    top: 'Top bar',
    tips: {
      rail: 'The narrow rail picks an area. Pages are listed beside it.',
      classic: 'Groups share one sidebar.',
      top: 'Page links sit in the top bar.',
    },
  },
  colors: { celadon: 'Spring', sea: 'Sky', copper: 'Apricot', plum: 'Wisteria' },
  preferences: {
    title: 'Preferences',
    description: 'These choices stay in this browser and do not affect other people.',
    language: 'Language',
    languageHint: 'This changes the sign-in page and the frame. Business pages stay in Chinese.',
    tabs: 'Tabs',
    tabsLabel: 'Show tabs',
    tabsHint: 'Remember open pages. Pinned tabs stay open.',
    compact: 'Compact tables',
    compactHint: 'Users, roles, and logs use shorter rows.',
    watermark: 'Watermark',
    watermarkLabel: 'Content watermark',
    watermarkHint: 'Tile the current name across the page without blocking clicks.',
    demoTitle: 'Demo data',
    demoBody: 'Changes to users, roles, and logs stay on this machine. Restoring brings back the initial set.',
    demoAction: 'Restore initial data',
    version: 'Version {version}',
    resetTitle: 'Restore demo data',
    resetBody: 'This clears users, roles, and logs changed in this browser, then reloads.',
    resetConfirm: 'Restore',
    resetCancel: 'Cancel',
    resetUnavailable: 'This session uses a real API, so there is no local demo data to restore.',
  },
  errors: {
    credentials: 'The account or password is incorrect, or the account is disabled.',
    expired: 'Your session has expired. Sign in again.',
    retry: 'That action did not finish. Try again shortly.',
  },
  nav: {
    groups: {
      workspace: { label: 'Workspace', short: 'Work' },
      business: { label: 'Business', short: 'Biz' },
      trade: { label: 'Trade', short: 'Trade' },
      content: { label: 'Content', short: 'Content' },
      org: { label: 'Organization', short: 'Org' },
      system: { label: 'System', short: 'System' },
      account: { label: 'Account', short: 'Me' },
    },
    modules: {
      overview: 'Overview',
      workspace: 'Workspace',
      inbox: 'Inbox',
      customers: 'Customers',
      contacts: 'Contacts',
      follows: 'Follow-ups',
      contracts: 'Contracts',
      tickets: 'Tickets',
      products: 'Products',
      orders: 'Orders',
      payments: 'Payments',
      notices: 'Notices',
      articles: 'Articles',
      banners: 'Banners',
      files: 'Files',
      departments: 'Departments',
      positions: 'Positions',
      staff: 'Staff',
      users: 'Users',
      roles: 'Roles',
      dicts: 'Dictionaries',
      settings: 'Settings',
      jobs: 'Scheduled jobs',
      menus: 'Menus',
      audit: 'Audit log',
      loginLogs: 'Sign-in log',
      profile: 'Profile',
      preferences: 'Preferences',
    },
  },
}

export const copies: Record<AppLocale, Copy> = { 'zh-CN': zh, 'en-US': en }

export function normalizeLocale(value: unknown): AppLocale {
  return value === 'en-US' || value === 'zh-CN' ? value : 'zh-CN'
}

export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (token, key: string) => (Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : token))
}

function isModuleName(name: string): name is keyof typeof zh.nav.modules {
  return Object.prototype.hasOwnProperty.call(zh.nav.modules, name)
}

function isRouteName(name: string): name is keyof typeof zh.routes {
  return Object.prototype.hasOwnProperty.call(zh.routes, name)
}

export function resolveTitle(locale: AppLocale, name: string, fallback = '') {
  const copy = copies[locale]
  if (isModuleName(name)) return copy.nav.modules[name]
  if (isRouteName(name)) return copy.routes[name]
  return fallback
}

export function moduleTitle(locale: AppLocale, name: string) {
  return resolveTitle(locale, name, name)
}

export function moduleHaystack(name: string, description: string, path: string) {
  return `${resolveTitle('zh-CN', name, name)} ${resolveTitle('en-US', name, name)} ${description} ${path}`.toLowerCase()
}

export function formatDocumentTitle(locale: AppLocale, route: { name?: unknown; meta?: { title?: unknown } }) {
  const name = typeof route.name === 'string' ? route.name : ''
  const fallback = typeof route.meta?.title === 'string' ? route.meta.title : ''
  const title = resolveTitle(locale, name, fallback)
  return title ? `${title} · QAdmin` : 'QAdmin'
}

export function shellError(locale: AppLocale, text: string) {
  const source = copies['zh-CN'].errors
  const key = (Object.keys(source) as Array<keyof typeof source>).find((item) => source[item] === text)
  return key ? copies[locale].errors[key] : text
}
