import { describe, expect, it } from 'vitest'
import { toCsv } from './csv'

describe('toCsv', () => {
  it('转义引号并写入 BOM', () => {
    expect(toCsv([['姓名', '说明'], ['林佳', '他说"好"']])).toBe('\uFEFF"姓名","说明"\n"林佳","他说""好"""')
  })
})
