function cell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`
}

export function toCsv(rows: (string | number)[][]) {
  return `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\n')}`
}

export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
