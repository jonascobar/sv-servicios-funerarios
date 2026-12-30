import negocio from '../data/negocio.json';
import datos from '../data/planes.json';
import marcas from '../data/marcas.json';

const rutas = ['/', '/servicios', ...datos.planes.map((p) => `/servicios/${p.id}`), ...marcas.map((m) => `/marcas/${m.id}`), '/cremaciones', '/repatriacion', '/cementerio', '/about', '/contacto', '/privacy-policy'];
export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `<url><loc>${negocio.sitio}${r}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
