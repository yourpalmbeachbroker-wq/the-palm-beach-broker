# Búsqueda de propiedades (IDX / MLS)

Estado: **solo preparado**. `/search` tiene el contenedor `#idx-search` (en `src/views/SearchPage.astro`) donde irá el widget o iframe. No hay proveedor contratado ni claves.

## Requisitos
1. **Membresía en el MLS con la compañía nueva.** El MLS probable es BeachesMLS (Broward, Palm Beaches & St. Lucie Realtors). Confirmar que The Palm Beach Broker Corp ya figura como oficina participante.
2. **Acuerdo de datos.** BeachesMLS exige un acuerdo escrito aparte para usar datos IDX o VOW ([acuerdo de participante, 2021](https://rworld.com/s/2021-BeachesMLS-Participant-Agreement.pdf)).
3. **Proveedor aprobado.** BeachesMLS publica su lista y ofrece el feed IDX sin costo a sus suscriptores ([rworld.com/idx](https://rworld.com/idx)). El proveedor cobra aparte.
4. **Reglas de presentación.** Entre otras, identificar a la compañía y la fuente de los datos. Revisar las reglas vigentes antes de publicar.

## Proveedores posibles
Precios de fuentes de terceros consultadas en diciembre de 2026. Confirmar con cada proveedor.

| Proveedor | Costo mensual aproximado | Notas |
|---|---|---|
| IDX Broker | $60 / $99 / $149 | Más cargo inicial. Funciona con sitios que no son WordPress |
| Showcase IDX | $94.95 / $124.95 | Más $0–$33 del MLS. Pensado para WordPress: confirmar si sirve con Astro |
| iHomefinder | Unos $50–$150, según la fuente | Cotiza por llamada |
| Buying Buddy | $49 / $77 | Confirmar cobertura de BeachesMLS |

Fuentes: [reallyo.com](https://www.reallyo.com/blog/idx-website-cost), [peregrine-it.com](https://peregrine-it.com/blog/mls-idx-integration-cost), [agentmarketingessentials.com](https://agentmarketingessentials.com/idx-broker-reviews/).

**Opción sin costo:** BeachesMLS permite generar un enlace IDX gratuito para insertar en un iframe desde Flexmls o Matrix ([rworld.com/idx](https://rworld.com/idx)). Sirve para empezar; hay que comprobar cuáles de las funciones de abajo incluye.

## Funciones que se quieren
- Buscar por ciudad o código postal
- Filtrar por precio, habitaciones, baños y tipo de propiedad
- Guardar favoritas
- Solicitar información o una visita
- Alertas de propiedades nuevas

## Falta decidir
- [ ] MLS y fecha de alta de la compañía nueva
- [ ] Proveedor y presupuesto mensual
- [ ] Si los registros y alertas deben entrar en Follow Up Boss (preguntar al proveedor)
- [ ] Si el proveedor ofrece la búsqueda en español
- [ ] Retirar o mantener los enlaces a Zillow, Realtor.com y Redfin

## Al integrarlo
El buscador del Home y los botones de Comunidades abren `/search?q=texto`: pasar ese valor a la búsqueda del proveedor.

Reemplazar el contenido de `#idx-search`, conectar "Save Property" y "Create a Property Alert" a las funciones del proveedor, y probar en móvil y en `/es/search`.
