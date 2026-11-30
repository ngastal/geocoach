// GeoGuessr stores the Street View panoId as hexadecimal ASCII
// (e.g. "6D3858..." → "m8X..."). Decode it to reopen the exact panorama.

export function decodePanoId(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  const s = raw.trim()
  if (s.length % 2 === 0 && /^[0-9a-fA-F]+$/.test(s)) {
    let out = ''
    for (let i = 0; i < s.length; i += 2) out += String.fromCharCode(parseInt(s.slice(i, i + 2), 16))
    // A real panoId only uses URL-safe base64 characters.
    if (/^[A-Za-z0-9_-]+$/.test(out)) return out
  }
  return s
}
