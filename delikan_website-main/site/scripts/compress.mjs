// Compression des photos de secours (JPEG, utilisées seulement par les navigateurs sans AVIF/WebP) :
// 1600 px au plus grand côté, qualité 80 (mozjpeg), progressives. Les versions AVIF/WebP restent dans media/opt.
import sharp from 'sharp'
import { readdirSync, renameSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'public/media'
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.jpg'))) {
  const src = join(DIR, f)
  const before = statSync(src).size
  await sharp(src)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80, mozjpeg: true, progressive: true })
    .toFile(src + '.tmp')
  renameSync(src + '.tmp', src)
  console.log(f, Math.round(before / 1024) + ' Ko →', Math.round(statSync(src).size / 1024) + ' Ko')
}
