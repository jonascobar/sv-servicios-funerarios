# Sitio de Asesoría Funeraria

Sitio estático hecho con Astro y pensado para Cloudflare Workers (archivos estáticos, plan gratuito).

## Cambios frecuentes

| Quiero cambiar | Archivo |
|---|---|
| Teléfono, correo, horario, Facebook | `src/data/negocio.json` |
| La promoción | `src/data/negocio.json`: edite `texto`, o ponga `"activa": false` para ocultarla |
| Qué incluye un plan, tasa 0 | `src/data/planes.json` |
| Funerarias y parques: sucursales, dirección, horario, mapa | `src/data/marcas.json` (lo que esté en `null` no se muestra) |
| Pasos del proceso | `src/components/Pasos.astro` |
| Cremaciones | `src/data/cremaciones.json` |
| Ciudades de repatriación | `src/data/ciudades.json` |
| Textos de una página | `src/pages/` |
| Fotos, logos y volantes | `src/assets/` (reemplace el archivo con el mismo nombre) |
| Redirecciones de URL antiguas | `public/_redirects` |

## Comandos

```bash
npm install
npm run dev            # ver el sitio mientras se edita
npm run build          # generar la carpeta dist
npm run verificar      # revisar enlaces, títulos, teléfono, precios y datos estructurados
npm run vista-previa   # probar con las redirecciones, igual que en Cloudflare
npm run verificar -- http://localhost:8787   # revisar un sitio en línea
```

Detenga `vista-previa` antes de volver a compilar; si no, responde 404 hasta reiniciarla.

## Reglas

- No publicar precios sin confirmación. `npm run verificar` falla si encuentra uno.
- El único teléfono del sitio es el de `negocio.json`.

## Fase 2: cotizador (no construido)

Cada plan tiene un `id` estable y un campo `precio` vacío que ninguna página muestra. La ruta `/cotizador` está libre.
Al construirlo, actualice la regla de precios de `scripts/verificar.mjs`.

## Publicación y cambio de DNS

Vea [docs/migracion.md](docs/migracion.md).
