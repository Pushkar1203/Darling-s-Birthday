import type { MediaItem } from './types'

function gradientPhoto(
  id: string,
  name: string,
  from: string,
  to: string,
  accent: string,
): MediaItem {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="a" cx="30%" cy="25%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="1500" fill="url(#g)"/>
  <rect width="1200" height="1500" fill="url(#a)"/>
  <circle cx="860" cy="1120" r="220" fill="${accent}" fill-opacity="0.18"/>
</svg>`

  return {
    id,
    kind: 'image',
    name,
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  }
}

export const SAMPLE_PHOTOS: MediaItem[] = [
  gradientPhoto('sample-1', 'golden-dusk.svg', '#2a1a14', '#8b5a3c', '#d4a574'),
  gradientPhoto('sample-2', 'rose-window.svg', '#1d1218', '#7a4550', '#e8b4b8'),
  gradientPhoto('sample-3', 'champagne-haze.svg', '#17120e', '#6d5340', '#e8c9a8'),
  gradientPhoto('sample-4', 'midnight-bloom.svg', '#100d12', '#4a3548', '#c98b91'),
  gradientPhoto('sample-5', 'soft-ember.svg', '#1a100c', '#704636', '#d4a574'),
  gradientPhoto('sample-6', 'blush-sky.svg', '#1c1416', '#8a5c62', '#f0c6c9'),
]
