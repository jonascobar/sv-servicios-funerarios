import type { ImageMetadata } from 'astro';

const todas = import.meta.glob<{ default: ImageMetadata }>('../assets/**/*.jpg', { eager: true });
export function imagen(ruta: string): ImageMetadata {
  const m = todas[`../assets/${ruta}.jpg`];
  if (!m) throw new Error(`No existe la imagen src/assets/${ruta}.jpg`);
  return m.default;
}
