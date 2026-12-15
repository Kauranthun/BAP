// TECH-06 : la PWA est installable (manifest complet, icônes présentes et aux bonnes dimensions).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const publicDir = join(process.cwd(), 'public')
const manifest = JSON.parse(readFileSync(join(publicDir, 'manifest.webmanifest'), 'utf8'))
const dimensionsPng = (fichier: string) => {
  const b = readFileSync(join(publicDir, fichier))
  expect(b.subarray(1, 4).toString()).toBe('PNG')
  return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`
}

describe('TECH-06 — PWA installable', () => {
  it('manifest : nom, démarrage, affichage autonome, couleurs', () => {
    expect(manifest).toMatchObject({ short_name: 'BAP', start_url: '/', display: 'standalone', lang: 'fr' })
    expect(manifest.theme_color).toMatch(/^#/)
  })

  it('icônes 192 et 512 (dont une « maskable ») présentes aux bonnes dimensions', () => {
    for (const icone of manifest.icons) expect(dimensionsPng(icone.src)).toBe(icone.sizes)
    const tailles = manifest.icons.map((i: { sizes: string }) => i.sizes)
    expect(tailles).toEqual(expect.arrayContaining(['192x192', '512x512']))
    expect(manifest.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true)
    expect(dimensionsPng('icons/apple-touch-icon.png')).toBe('180x180')
  })

  it('index.html déclare le manifest et le service worker existe', () => {
    const html = readFileSync(join(process.cwd(), 'index.html'), 'utf8')
    expect(html).toContain('rel="manifest" href="/manifest.webmanifest"')
    expect(existsSync(join(publicDir, 'sw.js'))).toBe(true)
  })
})
