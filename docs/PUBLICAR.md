# Configuración, pruebas y publicación

## Estado (30 de diciembre de 2026)
Código terminado en la rama `nuevo-sitio`, salvo el logo original. Compila y pasan las pruebas. Los `TODO_CONFIRMAR` que quedan están en la lista de pendientes. Revisado en móvil y computadora, en inglés y español, con servicios simulados. El pull request hacia `main` está abierto; falta probar en la vista previa y no debe fusionarse antes.

## Pendientes
**Necesarios antes de publicar**
- [ ] Quitar los avisos de Netlify a `followupboss.me`, después de confirmar la prueba (ver "Avisos de Netlify").
- [ ] Crear `SMTP_PASS` como secreta en Netlify. `SMTP_USER` ya existe; no marcarla como secreta, porque ese correo aparece en el sitio y el escáner de Netlify haría fallar la publicación.
- [ ] Abrir la vista previa y probar los formularios con Follow Up Boss y correos reales, con datos propios que después se borran (ver "Vista previa").
- [ ] Preparar Follow Up Boss para candidatos (ver "En Follow Up Boss").
- [ ] Revisar las traducciones listadas en `_revisionHumana`, al inicio de `src/i18n/es.json`.

**Esperan algo de Dani**
- [ ] **Logo original**: SVG, o PNG de al menos 1500 px de ancho con fondo transparente. Hoy se usa `logo-transparente.png`, la captura de WhatsApp con el fondo quitado. Al recibirlo: cambiar `site.logo` y regenerar `public/favicon-512.png` y `public/og/`. No usar `Logos (7).png`, que es el de mayo.
- [ ] **Foto del hero** (TODO_CONFIRMAR): la actual es un fotograma del video del sitio. Reemplazar los dos archivos de `public/hero/` (2400 x 1350 y 1080 x 1350).
- [ ] **Descripción de las 8 comunidades** (TODO_CONFIRMAR), en inglés y español: `src/data/communities.ts`. En local y en la vista previa se ve un recuadro; en el sitio publicado, el espacio queda oculto.
- [ ] Confirmar la lista de comunidades y sus fotos (son de casas vendidas en cada una).
- [ ] Tipos de propiedad, plazos de venta e idiomas: se quedan como están salvo que Dani diga otra cosa.

**Decidido (30 de diciembre de 2026)**
- Entidad: The Palm Beach Broker Corp.
- Cargo: Founder & Licensed Real Estate Broker.
- Dirección: 3038 S Jog Road, Greenacres, FL 33467.
- Sin calendario en línea: las citas se piden con el formulario "Request an Appointment".
- Beneficios de /join aprobados y visibles (`showBenefits: true`).
- Consentimiento de /join aprobado y testimonios confirmados como reales.

## Variables de entorno (Netlify > Environment variables)
| Variable | Estado | Para qué |
|---|---|---|
| `FUB_API_KEY` | Ya existe | Follow Up Boss |
| `SMTP_USER` | Ya existe | Cuenta de Gmail que envía los correos |
| `SMTP_PASS` | **Falta** | Contraseña de aplicación de esa cuenta (Google > Seguridad; requiere verificación en dos pasos). No es la contraseña normal |
| `NOTIFY_EMAIL` | Opcional | Quién recibe las solicitudes de agentes y de citas. Por defecto, el correo de `site.ts` |
| `SMTP_HOST`, `SMTP_PORT` | Opcional | Solo si no es Gmail |

Sin `SMTP_*` las solicitudes se guardan en FUB, pero no sale el correo de agradecimiento ni el aviso directo a Gmail. En ese caso queda una copia en Netlify Forms, que avisa a las direcciones configuradas allí.

## Avisos de Netlify (Forms > Submission notifications)
Al empezar había dos avisos para "any form": uno a `thepalmbeachbroker@yahoo.com` y otro a `thepalmbeachbroker@followupboss.me`.

1. **Quitar los avisos a `followupboss.me`** cuando se confirme en la vista previa que los leads llegan por la API. Hasta entonces, un mismo envío puede registrarse dos veces en FUB.
2. El aviso a `yourpalmbeachbroker@gmail.com` para "any form" ya está creado (31 de diciembre de 2026).

## Cómo viaja cada formulario
| Formulario | Netlify Forms | Follow Up Boss |
|---|---|---|
| `contact` | Siempre | API, `Website - Contact Form` |
| `questionnaire` (/start, compradores y vendedores) | Siempre | API, `Website - Buyer & Seller Questionnaire` |
| `home-valuation` | Siempre | API, `Website - Home Valuation` |
| `appointment-request` (citas) | Solo si falla FUB o el aviso por correo | API, `Website - Appointment Request` |
| `agent-application` (/join) | Solo si falla FUB o el aviso por correo | API, `Website - Agent Recruitment` |

La función está en `netlify/functions/lead.mts`. Los candidatos se crean con `POST /people`, que según la documentación de FUB no activa automatizaciones ni planes de acción.

## En Follow Up Boss (a mano)
- Comprobar que el usuario se llama exactamente "Danieyis Jimenez"; si no, el candidato queda sin asignar.
- El plan de seguimiento de candidatos ya está creado; hay que aplicarlo a mano. Falta la lista filtrada: FUB solo permite crearla cuando algún contacto tenga la etiqueta de reclutamiento.
- Excluir la etiqueta de reclutamiento de cualquier campaña que se active por etiquetas o listas.

## Probar en local
```
npm install
npm test         # función de leads, sin tocar FUB ni enviar correos
npm run dev      # páginas
npx netlify dev  # páginas y función; usa la clave real si el proyecto está vinculado
```
Netlify Forms no funciona en local.

## Vista previa
Netlify solo publica `main` y los pull requests. Para ver esta rama, abrir un PR de `nuevo-sitio` hacia `main` **sin fusionarlo**.

**La vista previa usa el Follow Up Boss real.** Probar con datos propios y borrar después esos contactos. Lista: valoración, contacto, cita, `/join` con un contacto nuevo y otro existente, en ambos idiomas; llegada de los correos; vista previa del enlace `/join` en WhatsApp.

El QR (`public/qr/`) apunta al dominio definitivo: funcionará al publicar.

## Cambios frecuentes
- Datos de la compañía, cargo, logo y beneficios de /join: `src/config/site.ts`
- Menús (encabezado, móvil y footer): `src/config/navigation.ts`
- Comunidades: `src/data/communities.ts`
- Tipografía: `src/styles/fonts.css` (Montserrat para todo el sitio, servida desde el propio dominio)
- Textos: `src/i18n/en.json` y `es.json` (`_revisionHumana` lista lo que debe revisar una persona)
