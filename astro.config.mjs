import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.serviciosfunerariosenelsalvador.com',
  output: 'static',
  trailingSlash: 'never',
  // Genera /servicios.html en vez de /servicios/index.html: conserva las URL sin barra final.
  build: { format: 'file' },
});
