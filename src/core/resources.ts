import type { IconName } from './icons'
import { permissions, type Permission } from './permission'
import { ApiError, type ActivityArea, type RecordRow } from '@/api/types'

export type FieldKind = 'text' | 'textarea' | 'number' | 'select'

export interface FieldDef {
  key: string
  label: string
  kind: FieldKind
  options?: { label: string; value: string }[]
  required?: boolean
  max?: number
  min?: number
  width?: number
  badge?: boolean
}

export interface ResourceDef {
  key: string
  path: string
  title: string
  description: string
  group: 'business' | 'trade' | 'content' | 'org' | 'system'
  icon: IconName
  read: Permission
  write: Permission
  nameKey: string
  area: ActivityArea
  fields: FieldDef[]
  rows: RecordRow[]
}

const choice = (pairs: [string, string][]) => pairs.map(([value, label]) => ({ value, label }))

export const resources: readonly ResourceDef[] = [
  {
    key: 'contacts', path: '/crm/contacts', title: '联系人', description: '客户公司里的具体对接人。',
    group: 'business', icon: 'call', read: permissions.contactsRead, write: permissions.contactsWrite, nameKey: 'name', area: 'contacts',
    fields: [
      { key: 'name', label: '姓名', kind: 'text', required: true, max: 32 },
      { key: 'customer', label: '客户公司', kind: 'text', required: true, max: 40 },
      { key: 'title', label: '职务', kind: 'text', required: true, max: 24 },
      { key: 'phone', label: '电话', kind: 'text', required: true, max: 20 },
      { key: 'email', label: '邮箱', kind: 'text', required: true, max: 60 },
    ],
    rows: [
      { id: 'ct-1', name: '顾明川', customer: '澄象科技', title: '采购负责人', phone: '13800002101', email: 'gu@chengxiang.example' },
      { id: 'ct-2', name: '唐小满', customer: '北窗设计', title: '设计总监', phone: '13800002102', email: 'tang@beichuang.example' },
      { id: 'ct-3', name: '叶信', customer: '江屿零售', title: '店长', phone: '13800002103', email: 'ye@jiangyu.example' },
      { id: 'ct-4', name: '苏晚宁', customer: '晚宁咨询', title: '合伙人', phone: '13800002104', email: 'su@wanning.example' },
    ],
  },
  {
    key: 'follows', path: '/crm/follows', title: '跟进记录', description: '记下每次沟通和下一次联系时间。',
    group: 'business', icon: 'chat', read: permissions.followsRead, write: permissions.followsWrite, nameKey: 'customer', area: 'follows',
    fields: [
      { key: 'customer', label: '客户公司', kind: 'text', required: true, max: 40 },
      { key: 'method', label: '方式', kind: 'select', badge: true, options: choice([['phone', '电话'], ['visit', '拜访'], ['online', '线上']]) },
      { key: 'content', label: '内容', kind: 'textarea', required: true, max: 200 },
      { key: 'owner', label: '跟进人', kind: 'text', required: true, max: 32 },
      { key: 'nextAt', label: '下次联系', kind: 'text', required: true, max: 20 },
    ],
    rows: [
      { id: 'fl-1', customer: '澄象科技', method: 'phone', content: '核对了十二月账单缺了导出字段。', owner: '周予安', nextAt: '2026-12-18' },
      { id: 'fl-2', customer: '北窗设计', method: 'visit', content: '看了邀请邮件进垃圾箱的路径。', owner: '林佳', nextAt: '2026-12-16' },
      { id: 'fl-3', customer: '江屿零售', method: 'online', content: '说明门店多时要按部门筛选。', owner: '何清和', nextAt: '2026-12-20' },
    ],
  },
  {
    key: 'contracts', path: '/crm/contracts', title: '合同', description: '登记合同编号、金额和签署状态。',
    group: 'business', icon: 'reader', read: permissions.contractsRead, write: permissions.contractsWrite, nameKey: 'code', area: 'contracts',
    fields: [
      { key: 'code', label: '合同编号', kind: 'text', required: true, max: 32 },
      { key: 'customer', label: '客户公司', kind: 'text', required: true, max: 40 },
      { key: 'amount', label: '金额', kind: 'number', min: 0, max: 99999999, width: 120 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['draft', '草稿'], ['signed', '已签署'], ['closed', '已结束']]) },
      { key: 'owner', label: '负责人', kind: 'text', required: true, max: 32 },
    ],
    rows: [
      { id: 'ht-1', code: 'HT-2026-001', customer: '澄象科技', amount: 128000, status: 'signed', owner: '周予安' },
      { id: 'ht-2', code: 'HT-2026-002', customer: '北窗设计', amount: 36000, status: 'draft', owner: '林佳' },
      { id: 'ht-3', code: 'HT-2026-003', customer: '酌见文化', amount: 86000, status: 'signed', owner: '沈知衡' },
      { id: 'ht-4', code: 'HT-2025-018', customer: '晚宁咨询', amount: 24000, status: 'closed', owner: '何清和' },
    ],
  },
  {
    key: 'products', path: '/trade/products', title: '产品', description: '维护可售产品、价格和库存。',
    group: 'trade', icon: 'cube', read: permissions.productsRead, write: permissions.productsWrite, nameKey: 'name', area: 'products',
    fields: [
      { key: 'name', label: '名称', kind: 'text', required: true, max: 32 },
      { key: 'sku', label: '编码', kind: 'text', required: true, max: 24 },
      { key: 'price', label: '单价', kind: 'number', min: 0, max: 9999999, width: 100 },
      { key: 'stock', label: '库存', kind: 'number', min: 0, max: 999999, width: 90 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['on', '在售'], ['off', '下架']]) },
    ],
    rows: [
      { id: 'pd-1', name: '标准版', sku: 'QA-STD', price: 1999, stock: 120, status: 'on' },
      { id: 'pd-2', name: '专业版', sku: 'QA-PRO', price: 4999, stock: 40, status: 'on' },
      { id: 'pd-3', name: '实施服务', sku: 'QA-SVC', price: 8000, stock: 999, status: 'on' },
      { id: 'pd-4', name: '旧版插件', sku: 'QA-OLD', price: 299, stock: 0, status: 'off' },
    ],
  },
  {
    key: 'orders', path: '/trade/orders', title: '订单', description: '从待付款到已关闭的订单。',
    group: 'trade', icon: 'cart', read: permissions.ordersRead, write: permissions.ordersWrite, nameKey: 'code', area: 'orders',
    fields: [
      { key: 'code', label: '订单号', kind: 'text', required: true, max: 32 },
      { key: 'customer', label: '客户公司', kind: 'text', required: true, max: 40 },
      { key: 'product', label: '产品', kind: 'text', required: true, max: 32 },
      { key: 'amount', label: '金额', kind: 'number', min: 0, max: 99999999, width: 110 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['pending', '待付款'], ['paid', '已付款'], ['shipped', '已交付'], ['closed', '已关闭']]) },
    ],
    rows: [
      { id: 'od-1', code: 'SO-1008', customer: '澄象科技', product: '专业版', amount: 4999, status: 'paid' },
      { id: 'od-2', code: 'SO-1007', customer: '北窗设计', product: '标准版', amount: 1999, status: 'pending' },
      { id: 'od-3', code: 'SO-1006', customer: '酌见文化', product: '实施服务', amount: 8000, status: 'shipped' },
      { id: 'od-4', code: 'SO-1005', customer: '江屿零售', product: '标准版', amount: 1999, status: 'closed' },
    ],
  },
  {
    key: 'payments', path: '/trade/payments', title: '收款', description: '对照订单登记到账。',
    group: 'trade', icon: 'card', read: permissions.paymentsRead, write: permissions.paymentsWrite, nameKey: 'code', area: 'payments',
    fields: [
      { key: 'code', label: '收款单号', kind: 'text', required: true, max: 32 },
      { key: 'orderCode', label: '订单号', kind: 'text', required: true, max: 32 },
      { key: 'amount', label: '金额', kind: 'number', min: 0, max: 99999999, width: 110 },
      { key: 'method', label: '方式', kind: 'select', options: choice([['transfer', '转账'], ['alipay', '支付宝'], ['wechat', '微信']]) },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['pending', '待到账'], ['received', '已到账']]) },
    ],
    rows: [
      { id: 'pay-1', code: 'RC-301', orderCode: 'SO-1008', amount: 4999, method: 'transfer', status: 'received' },
      { id: 'pay-2', code: 'RC-302', orderCode: 'SO-1006', amount: 4000, method: 'alipay', status: 'received' },
      { id: 'pay-3', code: 'RC-303', orderCode: 'SO-1006', amount: 4000, method: 'wechat', status: 'pending' },
    ],
  },
  {
    key: 'articles', path: '/content/articles', title: '文章', description: '产品说明和内部知识。',
    group: 'content', icon: 'news', read: permissions.articlesRead, write: permissions.articlesWrite, nameKey: 'title', area: 'articles',
    fields: [
      { key: 'title', label: '标题', kind: 'text', required: true, max: 40 },
      { key: 'category', label: '栏目', kind: 'select', options: choice([['product', '产品'], ['ops', '运营'], ['hr', '人事']]) },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['draft', '草稿'], ['published', '已发布']]) },
      { key: 'summary', label: '摘要', kind: 'textarea', required: true, max: 200 },
    ],
    rows: [
      { id: 'ar-1', title: '权限码怎么命名', category: 'product', status: 'published', summary: '读和写分开，管理权限保存时自动带上查看。' },
      { id: 'ar-2', title: '工单优先级怎么用', category: 'ops', status: 'published', summary: '紧急只留给正在影响登录或收款的问题。' },
      { id: 'ar-3', title: '新成员入职清单', category: 'hr', status: 'draft', summary: '账号、部门、岗位和第一周跟进。' },
    ],
  },
  {
    key: 'banners', path: '/content/banners', title: '轮播', description: '首页和登录页上的展示位。',
    group: 'content', icon: 'image', read: permissions.bannersRead, write: permissions.bannersWrite, nameKey: 'title', area: 'banners',
    fields: [
      { key: 'title', label: '标题', kind: 'text', required: true, max: 32 },
      { key: 'placement', label: '位置', kind: 'select', options: choice([['home', '首页'], ['login', '登录页']]) },
      { key: 'sort', label: '排序', kind: 'number', min: 0, max: 99, width: 80 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['on', '展示'], ['off', '隐藏']]) },
    ],
    rows: [
      { id: 'bn-1', title: '十二月值班', placement: 'home', sort: 1, status: 'on' },
      { id: 'bn-2', title: '客户档案说明', placement: 'home', sort: 2, status: 'on' },
      { id: 'bn-3', title: '登录页标语', placement: 'login', sort: 1, status: 'on' },
    ],
  },
  {
    key: 'positions', path: '/org/positions', title: '岗位', description: '岗位和职级，不等于登录角色。',
    group: 'org', icon: 'briefcase', read: permissions.positionsRead, write: permissions.positionsWrite, nameKey: 'name', area: 'positions',
    fields: [
      { key: 'name', label: '岗位', kind: 'text', required: true, max: 24 },
      { key: 'code', label: '编码', kind: 'text', required: true, max: 24 },
      { key: 'department', label: '部门', kind: 'text', required: true, max: 24 },
      { key: 'rank', label: '职级', kind: 'select', options: choice([['staff', '专员'], ['lead', '主管'], ['manager', '经理']]) },
    ],
    rows: [
      { id: 'pos-1', name: '产品经理', code: 'PM', department: '产品', rank: 'manager' },
      { id: 'pos-2', name: '运营专员', code: 'OPS', department: '运营', rank: 'staff' },
      { id: 'pos-3', name: '客户成功', code: 'CS', department: '客户成功', rank: 'staff' },
      { id: 'pos-4', name: '财务主管', code: 'FIN', department: '总部', rank: 'lead' },
    ],
  },
  {
    key: 'staff', path: '/org/staff', title: '员工档案', description: '人事档案。登录账号在用户管理里单独维护。',
    group: 'org', icon: 'person', read: permissions.staffRead, write: permissions.staffWrite, nameKey: 'name', area: 'staff',
    fields: [
      { key: 'name', label: '姓名', kind: 'text', required: true, max: 32 },
      { key: 'jobNo', label: '工号', kind: 'text', required: true, max: 16 },
      { key: 'department', label: '部门', kind: 'text', required: true, max: 24 },
      { key: 'position', label: '岗位', kind: 'text', required: true, max: 24 },
      { key: 'phone', label: '电话', kind: 'text', required: true, max: 20 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['employed', '在职'], ['left', '离职']]) },
    ],
    rows: [
      { id: 'st-1', name: '沈知衡', jobNo: 'E001', department: '总部', position: '产品经理', phone: '13800003101', status: 'employed' },
      { id: 'st-2', name: '周予安', jobNo: 'E002', department: '产品', position: '产品经理', phone: '13800003102', status: 'employed' },
      { id: 'st-3', name: '林佳', jobNo: 'E003', department: '运营', position: '运营专员', phone: '13800003103', status: 'employed' },
      { id: 'st-4', name: '何清和', jobNo: 'E004', department: '客户成功', position: '客户成功', phone: '13800003104', status: 'employed' },
      { id: 'st-5', name: '许知衡', jobNo: 'E005', department: '运营', position: '运营专员', phone: '13800003105', status: 'left' },
    ],
  },
  {
    key: 'jobs', path: '/system/jobs', title: '定时任务', description: '登记任务名称、周期和最近结果。这里不会真的跑任务。',
    group: 'system', icon: 'timer', read: permissions.jobsRead, write: permissions.jobsWrite, nameKey: 'name', area: 'jobs',
    fields: [
      { key: 'name', label: '任务', kind: 'text', required: true, max: 32 },
      { key: 'cron', label: '周期', kind: 'text', required: true, max: 32 },
      { key: 'status', label: '状态', kind: 'select', badge: true, options: choice([['running', '启用'], ['paused', '暂停']]) },
      { key: 'lastResult', label: '最近结果', kind: 'text', required: true, max: 40 },
    ],
    rows: [
      { id: 'job-1', name: '清理过期会话', cron: '0 0 * * *', status: 'running', lastResult: '成功' },
      { id: 'job-2', name: '汇总昨日工单', cron: '30 8 * * *', status: 'running', lastResult: '成功' },
      { id: 'job-3', name: '同步客户级别', cron: '0 */6 * * *', status: 'paused', lastResult: '已暂停' },
    ],
  },
]

const byKey = new Map(resources.map((item) => [item.key, item]))

export function resourceByKey(key: string) {
  return byKey.get(key)
}

export function seedBundles(): Record<string, RecordRow[]> {
  return Object.fromEntries(resources.map((item) => [item.key, item.rows.map((row) => ({ ...row }))]))
}

export function validateResource(key: string, input: Record<string, unknown>): Record<string, string | number> {
  const resource = resourceByKey(key)
  if (!resource) throw new ApiError('没有这个资料类型。', 404)
  const values: Record<string, string | number> = {}
  for (const field of resource.fields) {
    const raw = input[field.key]
    if (field.kind === 'number') {
      const value = typeof raw === 'number' ? raw : Number(raw)
      const min = field.min ?? 0
      const max = field.max ?? 1_000_000_000
      if (!Number.isFinite(value) || value < min || value > max) throw new ApiError(`${field.label}须为 ${min}–${max} 的数字。`, 422)
      values[field.key] = Math.round(value * 100) / 100
      continue
    }
    if (field.kind === 'select') {
      const value = String(raw ?? '')
      if (!field.options?.some((item) => item.value === value)) throw new ApiError(`${field.label}无效。`, 422)
      values[field.key] = value
      continue
    }
    const value = String(raw ?? '').trim()
    const max = field.max ?? 80
    if ((field.required ?? true) && !value) throw new ApiError(`请填写${field.label}。`, 422)
    if (value.length > max) throw new ApiError(`${field.label}不能超过 ${max} 个字符。`, 422)
    values[field.key] = value
  }
  return values
}
