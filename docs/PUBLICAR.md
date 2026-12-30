# Configuración, pruebas y publicación

## Variables de entorno (Netlify > Environment variables)
| Variable | Estado | Para qué |
|---|---|---|
| `FUB_API_KEY` | Ya existe | Follow Up Boss |
| `SMTP_USER` | **Falta** | Cuenta de Gmail que envía los correos |
| `SMTP_PASS` | **Falta** | Contraseña de aplicación de esa cuenta (Google > Seguridad; requiere verificación en dos pasos). No es la contraseña normal |
| `NOTIFY_EMAIL` | Opcional | Quién recibe las solicitudes de agentes. Por defecto, el correo de `site.ts` |
| `SMTP_HOST`, `SMTP_PORT` | Opcional | Solo si no es Gmail |

Sin `SMTP_*` las solicitudes se guardan en FUB, pero no sale el correo de agradecimiento.

## Avisos de Netlify (Forms > Submission notifications)
Hoy hay dos avisos para "any form": uno a `thepalmbeachbroker@yahoo.com` y otro a `thepalmbeachbroker@followupboss.me`.

1. **Antes de publicar:** cambiar el de `followupboss.me` para que cubra solo `contact` y `questionnaire`. Si no, las solicitudes de agentes que pasen por Netlify Forms entrarán en FUB como leads normales, y las valoraciones llegarán dos veces.
2. Agregar un aviso por correo a `yourpalmbeachbroker@gmail.com` para "any form". Netlify puede pedir que esa dirección confirme.

## Cómo viaja cada formulario
| Formulario | Netlify Forms | Follow Up Boss |
|---|---|---|
| `contact` | Siempre | Por el correo de Netlify, como hasta ahora |
| `questionnaire` (/start) | Siempre | Por el correo de Netlify, como hasta ahora |
| `home-valuation` | Siempre | API, `Website - Home Valuation` |
| `agent-application` (/join) | Solo si falla FUB o el aviso por correo | API, `Website - Agent Recruitment` |

La función está en `netlify/functions/lead.mts`. Los candidatos se crean con `POST /people`, que según la documentación de FUB no activa automatizaciones ni planes de acción.

## En Follow Up Boss (a mano)
- Comprobar que el usuario se llama exactamente "Danieyis Jimenez"; si no, el candidato queda sin asignar.
- Crear la lista filtrada y el plan de seguimiento para candidatos con los nombres de la guía. La función no aplica el plan automáticamente.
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

**La vista previa usa el Follow Up Boss real.** Probar con datos propios y borrar después esos contactos. Lista: valoración, contacto, `/join` con un contacto nuevo y otro existente, en ambos idiomas; llegada de los correos; vista previa del enlace `/join` en WhatsApp.

El QR (`public/qr/`) apunta al dominio definitivo: funcionará al publicar.

## Cambios frecuentes
- Datos de la compañía, cargo, logo y calendario: `src/config/site.ts`
- Menú: `src/config/navigation.ts`
- Textos: `src/i18n/en.json` y `es.json` (`_revisionHumana` lista lo que debe revisar una persona)
