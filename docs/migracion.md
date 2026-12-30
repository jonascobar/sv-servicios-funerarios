# Guía de migración de Wix a Cloudflare

Ningún paso que publique, cambie el DNS o cancele Wix se hace sin confirmación expresa del dueño.

## 5. Publicar en la dirección temporal

En Cloudflare: *Workers & Pages* → *Create* → importar un repositorio de GitHub → autorizar solo `sv-servicios-funerarios`.

| Campo | Valor |
|---|---|
| Nombre del proyecto | `sv-servicios-funerarios` (debe coincidir con `wrangler.jsonc`) |
| Rama de producción | `main` (cada cambio que llegue a `main` se publica solo) |
| Build command | `npm run build && npm run verificar` |
| Deploy command | `npx wrangler deploy` |
| Directorio raíz | dejar vacío o `/` |

Resultado: una dirección `*.workers.dev`, que responde con `X-Robots-Tag: noindex` para no aparecer en Google.

## 6. Cambio de DNS sin caídas

### Registros actuales (leídos de Wix y verificados en DNS público)
| Tipo | Nombre | Valor |
|---|---|---|
| A | `@` | 185.230.63.107, 185.230.63.171, 185.230.63.186 |
| CNAME | `www` | cdn3.wixdns.net |
| MX | `@` | 10 serviciosfunerariosenelsalvador-com.mail.protection.outlook.com |
| TXT (SPF) | `@` | `v=spf1 include:spf.protection.outlook.com include:mail.zendesk.com -all` |
| TXT | `@` | `MS=ms43759177` |
| CNAME (DKIM) | `selector1._domainkey` | selector1-serviciosfunerariosenelsalvador-com._domainkey.serviciosfunerariosenelsalv.p-v1.dkim.mail.microsoft |
| CNAME (DKIM) | `selector2._domainkey` | selector2-serviciosfunerariosenelsalvador-com._domainkey.serviciosfunerariosenelsalv.p-v1.dkim.mail.microsoft |
| CNAME | `autodiscover` | autodiscover.outlook.com |

No hay DMARC, CAA ni AAAA. **DNSSEC está desactivado**, así que no hay nada que apagar antes del cambio.

Son **dos cambios separados**: primero quién administra el DNS y, días después, a dónde apunta el sitio. Así, si algo falla, se sabe qué fue.

### Etapa A: mover el DNS; el sitio sigue en Wix
1. **Tú, en Cloudflare:** *Add a domain* → plan Free. Importa los registros.
2. **Juntos:** comparamos con la tabla. Todos en **DNS only (nube gris)**. Me pasas una captura.
3. **Yo:** consulto los nameservers de Cloudflare directamente, si el entorno lo permite, o te doy los comandos.
4. **Tú, en GoDaddy, tras confirmarlo:** *Domain Portfolio* → tu dominio → *DNS* → *Nameservers* → *Change* → *I'll use my own*. Anotas los dos actuales y pones los dos de Cloudflare. No toques nada más.
5. Esperamos el estado **Active**. Puede tardar minutos o hasta 24–48 h; mientras tanto ambos DNS responden lo mismo y no debería haber caída.
6. Comprobamos sitio, registros de correo y que el certificado de Cloudflare esté activo. Esperamos 48 h.

### Etapa B: apuntar el sitio a Cloudflare
En un horario de poco tráfico y con tu confirmación:
1. **Tú, en Cloudflare:** borras el CNAME `www` (Cloudflare no permite asignar el dominio si existe) y enseguida agregas `www.serviciosfunerariosenelsalvador.com` como *Custom Domain* del Worker. Puede haber una interrupción breve en este paso.
2. **Tú:** cambias los tres A de `@` por un registro proxied de relleno y creas una *Redirect Rule*: sin `www` → `https://www...`, 301, conservando ruta y parámetros. `_redirects` no sirve para esto.
3. **Tú:** activas *Always Use HTTPS*.
4. **Yo:** repito todas las pruebas sobre el dominio real.
5. **Riesgo a vigilar:** Wix también usa la red de Cloudflare para `www`, y podría haber conflicto entre ambas cuentas. Si `www` sigue mostrando Wix, revertimos y lo resolvemos antes de reintentar.

### Cómo revertir
| Falla | Acción | Efecto |
|---|---|---|
| Sitio, tras la etapa B | Quitar el Custom Domain y la regla; restaurar los 3 A y el CNAME `www` en DNS only | Normalmente minutos |
| Una actualización posterior | *Deployments* → *Rollback* en Cloudflare | Inmediato |
| DNS, en la etapa A | Corregir el registro en Cloudflare. Último recurso: volver a `ns0/ns1.wixdns.net` en GoDaddy | Hasta 48 h |

**Esto solo funciona con Wix activo y el dominio aún conectado allí.** No desconectes el dominio en Wix durante el proceso.

## 7. Lista final antes de cancelar Wix

**Hazlo ya:** revisa en Wix la **fecha de renovación** del plan. Si está cerca, me avisas: puede convenir apagar la renovación automática, que es distinto de cancelar de inmediato. Lo decidimos juntos.

- [ ] Al menos 2 semanas funcionando en Cloudflare
- [ ] Los nameservers públicos son los de Cloudflare
- [ ] `www`, sin `www`, `http` y `https` llegan a la misma dirección, con certificado válido
- [ ] Todas las URLs antiguas redirigen bien
- [ ] WhatsApp, llamada, correo, formulario y Facebook probados desde El Salvador y EE. UU.
- [ ] Sitemap enviado en Search Console, sin aumento de errores 404
- [ ] Ninguna imagen, video o enlace depende de Wix
- [ ] Exportaste contactos, mensajes de formularios, facturas y estadísticas de Wix que quieras guardar
- [ ] En Wix no hay otro servicio activo de este sitio (correo, dominio, apps)
- [ ] Respaldo de Wix (ZIP) guardado en la computadora del dueño
- [ ] **Tu confirmación expresa.** Cancelas solo el plan de "Asesoría Funeraria", no el de tus otros sitios

**Después, opcional:** activar DNSSEC en Cloudflare y registrar el DS en GoDaddy; decidir qué hacer con Microsoft 365 y Zendesk. Si pagas Microsoft 365 y no lo usas, hay otro ahorro posible.


## Dirección oficial sin `www`

- La dirección oficial (canonical, sitemap y datos estructurados) es `https://serviciosfunerariosenelsalvador.com`.
- En Cloudflare, el Worker tiene dos *Custom Domains*: sin `www` y con `www`. Las dos abren el sitio.
- **No crear una redirección de `www` a sin `www`.** Hasta este cambio existió la redirección contraria (301) y los navegadores la guardan: quien la tenga quedaría en un bucle ("demasiadas redirecciones"). Google usa la dirección oficial aunque no haya redirección.
- La regla antigua (sin `www` → `www`) queda desactivada.
