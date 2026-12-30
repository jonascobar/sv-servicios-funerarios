// Uso: npm run verificar                      -> revisa la carpeta dist
//      npm run verificar -- https://direccion -> además prueba un sitio en línea
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const errores = [];
const exigir = (ok, texto) => { if (!ok) errores.push(texto); };
const archivos = readdirSync('dist', { recursive: true }).map(String);
const paginas = archivos.filter((f) => f.endsWith('.html'));
const titulos = new Map(), descripciones = new Map();

const rutaExiste = (r) => r === '/' || existsSync(join('dist', decodeURI(r))) || existsSync(join('dist', `${decodeURI(r)}.html`));
const prohibido = [
  [/7716[\s-]?4554/, 'teléfono retirado'],
  [/\$\s?\d/, 'precio publicado'],
  [/wixstatic|wixsite|parastorage|wixdns/i, 'dependencia de Wix'],
];

for (const p of paginas) {
  const h = readFileSync(join('dist', p), 'utf8');
  for (const [re, que] of prohibido) exigir(!re.test(h), `${p}: ${que}`);
  exigir((h.match(/<h1[\s>]/g) ?? []).length === 1, `${p}: debe tener un solo h1`);
  const t = h.match(/<title>(.*?)<\/title>/)?.[1], d = h.match(/name="description" content="([^"]*)"/)?.[1];
  exigir(t && t.length <= 70, `${p}: título ausente o largo (${t?.length})`);
  exigir(d && d.length <= 175, `${p}: descripción ausente o larga (${d?.length})`);
  exigir(!titulos.has(t), `${p}: título repetido con ${titulos.get(t)}`); titulos.set(t, p);
  exigir(!descripciones.has(d), `${p}: descripción repetida`); descripciones.set(d, p);
  for (const img of h.match(/<img[^>]*>/g) ?? []) exigir(/\salt(=|\s|>)/.test(img), `${p}: imagen sin alt`);
  for (const [, u] of h.matchAll(/(?:href|src|poster)="(\/[^"#?]*)/g)) exigir(rutaExiste(u), `${p}: enlace roto ${u}`);
  for (const [, u] of h.matchAll(/href="(https:\/\/wa\.me[^"]*|tel:[^"]*)"/g)) exigir(u.includes('50379245814'), `${p}: número incorrecto ${u}`);
  const j = h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
  try {
    const g = JSON.parse(j)['@graph'];
    exigir(g.some((x) => x['@type'] === 'LocalBusiness' && x.telephone && x.address), `${p}: LocalBusiness incompleto`);
  } catch { errores.push(`${p}: datos estructurados inválidos`); }
}

const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
exigir(urls.length === paginas.length - 1, `sitemap: ${urls.length} URL para ${paginas.length - 1} páginas`);
for (const u of urls) {
  exigir(rutaExiste(u), `sitemap: no existe ${u}`);
  const f = u === '/' ? 'index.html' : `${u.slice(1)}.html`;
  const canon = readFileSync(join('dist', f), 'utf8').match(/rel="canonical" href="([^"]*)"/)?.[1];
  exigir(sitemap.includes(`<loc>${canon}</loc>`), `${f}: canonical ${canon} no está en el sitemap`);
}

const reglas = readFileSync('public/_redirects', 'utf8').split('\n').filter((l) => l.startsWith('/')).map((l) => l.split(/\s+/));
for (const [de, a] of reglas) exigir(rutaExiste(a), `redirección ${de}: destino inexistente ${a}`);

exigir(reglas.every(([de]) => /^[\x21-\x7e]+$/.test(de)), '_redirects: Cloudflare no reconoce reglas con tildes; use un comodín');

// Direcciones reales de Wix con tildes, cubiertas por los comodines de _redirects.
const conTildes = [
  ['/product-page/servicio-mónaco', '/servicios/monaco'],
  ['/product-page/cremación-columbario-ónix', '/cremaciones'],
  ['/product-page/cremación-columbario-cristal-o-mármol', '/cremaciones'],
];
const antiguas = [...reglas.filter(([de]) => !de.includes('*')), ...conTildes];

const base = process.argv[2]?.replace(/\/$/, '');
if (base) {
  const ver = async (r, estado, destino) => {
    const x = await fetch(base + r, { redirect: 'manual' });
    exigir(x.status === estado, `${r}: respondió ${x.status}, se esperaba ${estado}`);
    if (destino) exigir(new URL(x.headers.get('location') ?? '/?', base).pathname === destino, `${r}: va a ${x.headers.get('location')}, no a ${destino}`);
    return x;
  };
  await Promise.all([
    ...urls.map((u) => ver(u, 200)),
    ...antiguas.map(([de, a]) => ver(encodeURI(de), 301, a)),
    ver('/robots.txt', 200), ver('/sitemap.xml', 200), ver('/no-existe', 404), ver('/servicios?page=2', 200),
  ]);
}

console.log(`${paginas.length} páginas, ${antiguas.length} redirecciones${base ? `, probado en ${base}` : ''}`);
if (errores.length) { console.error(errores.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log('✓ Todo correcto');
