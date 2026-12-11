import type { Permission } from '@/core/permission'
import { resourceByKey, validateResource } from '@/core/resources'
import type { DemoDatabase } from './demo-data'
import { ApiError, type Activity, type AdminApi, type RecordRow, type Session } from './types'

interface RecordsContext {
  readDatabase: () => DemoDatabase
  authorize: (data: DemoDatabase, ...required: Permission[]) => Session
  commit: (data: DemoDatabase, entry: Pick<Activity, 'actor' | 'area' | 'detail' | 'result'>) => void
  newId: () => string
}

export function recordsApi(ctx: RecordsContext): Pick<AdminApi, 'listRecords' | 'saveRecord' | 'deleteRecord'> {
  const { readDatabase, authorize, commit, newId } = ctx

  function specOf(resource: string) {
    const spec = resourceByKey(resource)
    if (!spec) throw new ApiError('没有这个资料类型。', 404)
    return spec
  }

  return {
    async listRecords(resource) {
      const spec = specOf(resource)
      const data = readDatabase()
      authorize(data, spec.read)
      return [...(data.bundles[resource] ?? [])]
    },
    async saveRecord(resource, input, id) {
      const spec = specOf(resource)
      const data = readDatabase()
      const session = authorize(data, spec.write)
      const values = validateResource(resource, input)
      const list = data.bundles[resource] ?? []
      const existing = id ? list.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('这条记录已不存在。', 404)
      const row: RecordRow = { id: existing?.id ?? newId(), ...values }
      data.bundles[resource] = existing ? list.map((item) => (item.id === id ? row : item)) : [row, ...list]
      commit(data, {
        actor: session.user.username,
        area: spec.area,
        detail: `${existing ? '更新' : '新增'}了${spec.title} ${row[spec.nameKey] ?? ''}`,
        result: 'success',
      })
      return row
    },
    async deleteRecord(resource, id) {
      const spec = specOf(resource)
      const data = readDatabase()
      const session = authorize(data, spec.write)
      const list = data.bundles[resource] ?? []
      const row = list.find((item) => item.id === id)
      if (!row) throw new ApiError('这条记录已不存在。', 404)
      data.bundles[resource] = list.filter((item) => item.id !== id)
      commit(data, {
        actor: session.user.username,
        area: spec.area,
        detail: `删除了${spec.title} ${row[spec.nameKey] ?? ''}`,
        result: 'success',
      })
    },
  }
}
