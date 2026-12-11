export interface TodoItem {
  id: string
  text: string
  done: boolean
}

function keyOf(userId: string) {
  return `qadmin-vue.todos.${userId}`
}

export function readTodos(userId: string): TodoItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(keyOf(userId)) || '[]') as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is TodoItem => {
      if (!item || typeof item !== 'object') return false
      const row = item as Partial<TodoItem>
      return typeof row.id === 'string' && typeof row.text === 'string' && typeof row.done === 'boolean'
    })
  } catch {
    return []
  }
}

export function writeTodos(userId: string, items: TodoItem[]) {
  localStorage.setItem(keyOf(userId), JSON.stringify(items))
}
