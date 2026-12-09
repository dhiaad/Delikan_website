import { PHOTOS } from '../data'
import PhotoSlot from './PhotoSlot'

// Photo responsive : AVIF puis WebP (générés par scripts/optimize-images.mjs), JPEG en secours.
// Tant que la photo n'est pas prête (voir PHOTOS dans data.js), on affiche le cadre avec sa consigne.
// `mobile` : nom d'une autre photo (cadrage vertical) servie à la place sur téléphone et tablette (< 900 px).
export default function Picture({ name, alt, sizes = '100vw', eager = false, className, imgClassName, mobile }) {
  const photo = PHOTOS[name]
  if (!photo?.ready) return <PhotoSlot name={name} className={className} />

  const set = (ext, n = name) => `/media/opt/${n}-800.${ext} 800w, /media/opt/${n}-1600.${ext} 1600w`
  const small = '(max-width: 899px)'
  return (
    <picture className={className}>
      {mobile && (
        <>
          <source media={small} type="image/avif" srcSet={set('avif', mobile)} sizes="100vw" />
          <source media={small} type="image/webp" srcSet={set('webp', mobile)} sizes="100vw" />
          <source media={small} srcSet={`/media/${mobile}.jpg`} />
        </>
      )}
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        className={imgClassName}
        src={`/media/${name}.jpg`}
        alt={alt}
        width="1200"
        height="1600"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  )
}
