// TECH-06 : génère les icônes PNG de la PWA (sans dépendance) : node scripts/generer-icones.mjs
// Dessin : fond bleu marine, bouée blanche, mer bleue ondulée (même dessin que public/favicon.svg).
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const MARINE = [12, 74, 110]
const BLANC = [255, 255, 255]
const MER = [56, 189, 248]

/** Couleur du point (x, y) dans [0, 1]². */
function couleur(x, y) {
  const dx = x - 0.5
  const dy = y - 0.5
  if (dx * dx + dy * dy > 0.3 * 0.3) return MARINE
  return y > 0.56 + 0.035 * Math.sin(x * 4 * Math.PI) ? MER : BLANC
}

const TABLE_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = TABLE_CRC[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const bloc = (type, donnees) => {
  const longueur = Buffer.alloc(4)
  longueur.writeUInt32BE(donnees.length)
  const corps = Buffer.concat([Buffer.from(type, 'ascii'), donnees])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(corps))
  return Buffer.concat([longueur, corps, crc])
}

function png(taille) {
  const SUR = 4 // sur-échantillonnage pour lisser les bords
  const lignes = Buffer.alloc(taille * (taille * 3 + 1))
  for (let y = 0; y < taille; y++) {
    lignes[y * (taille * 3 + 1)] = 0
    for (let x = 0; x < taille; x++) {
      const somme = [0, 0, 0]
      for (let sy = 0; sy < SUR; sy++)
        for (let sx = 0; sx < SUR; sx++) {
          const c = couleur((x + (sx + 0.5) / SUR) / taille, (y + (sy + 0.5) / SUR) / taille)
          for (let i = 0; i < 3; i++) somme[i] += c[i]
        }
      for (let i = 0; i < 3; i++) lignes[y * (taille * 3 + 1) + 1 + x * 3 + i] = Math.round(somme[i] / (SUR * SUR))
    }
  }
  const entete = Buffer.alloc(13)
  entete.writeUInt32BE(taille, 0)
  entete.writeUInt32BE(taille, 4)
  entete.set([8, 2, 0, 0, 0], 8) // 8 bits, RVB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloc('IHDR', entete),
    bloc('IDAT', deflateSync(lignes, { level: 9 })),
    bloc('IEND', Buffer.alloc(0)),
  ])
}

for (const [taille, nom] of [
  [192, 'icon-192.png'],
  [512, 'icon-512.png'],
  [180, 'apple-touch-icon.png'],
]) {
  writeFileSync(new URL(`../public/icons/${nom}`, import.meta.url), png(taille))
  console.log(`public/icons/${nom} (${taille}×${taille})`)
}
