/** Browser download helper. No network: everything is generated in memory. */
export function downloadText(name: string, content: string, type = 'text/plain;charset=utf-8'): void {
  downloadBlob(name, new Blob([content], { type }))
}

export function downloadBytes(name: string, bytes: Uint8Array, type = 'application/zip'): void {
  downloadBlob(name, new Blob([bytes as BlobPart], { type }))
}

function downloadBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'assessment'
}
