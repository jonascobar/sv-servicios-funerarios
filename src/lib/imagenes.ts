import type { ImageMetadata } from 'astro';

const todas = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.{webp,jpg}', { eager: true });
export function imagen(ruta: string): ImageMetadata {
  const m = todas[`../assets/${ruta}.webp`] ?? todas[`../assets/${ruta}.jpg`];
  if (!m) throw new Error(`No existe la imagen src/assets/${ruta}.webp ni .jpg`);
  return m.default;
}
