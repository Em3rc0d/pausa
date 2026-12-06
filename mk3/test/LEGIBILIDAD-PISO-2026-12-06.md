# MK3-P1 · Corrección acotada de legibilidad y contraste de controles — 06-12-2026

**Estado:** PROPUESTA en pull request. **NO** cierra G06 ni declara conformidad WCAG.
**Tipo de cambio:** defecto de accesibilidad tratado como cambio acotado (regla 3 de [MK3](../README.md)): solo `app/styles.css` + prueba nativa en `app/tests/a11y-contract.test.js`. Sin cambios de comportamiento, datos, medios, selección ni textos.
**Estándar de referencia:** `framework/UI_UX_STANDARD.md` de Build Room (TYP-02, TYP-03, TYP-04, A11Y-05, A11Y-06, CLR-01).

## Defecto observado
- Las media queries de 850, 650 y 360 px **reducían** el texto en móviles hasta 5.8–9 px (`.hero-label`, `.routine-meta`, `.guide-preview-label`, `.mobile-nav-item`, botones de 8–10 px). En v1.12.0 había 188 reglas ≤ 10 px y 60 reglas ≤ 8 px.
- Los bordes de campos (`#dfe8e1`, `#dce7de`, `#dce7e0`, `#d7e1db`) tenían ≈ 1.27:1 y la pista apagada del interruptor (`#d3ddd5`) 1.39:1 contra blanco (WCAG 1.4.11 pide 3:1).
- Había 8 colores distintos de anillo de foco, con 1.7–2.7:1.
- `#reminderStatus` (`#657551` sobre `#f0f3e8`) tenía 4.43:1 (axe `color-contrast`).

## Cambio aplicado (en el lugar, sin capa nueva de sobrescritura)
| Ajuste | Reglas tocadas |
|---|---:|
| `font-size` < 12 px → 12 px (piso; nada baja de 12 px en ningún ancho) | 287 |
| Campos de texto, `select` y `textarea` < 16 px → 16 px | 7 |
| Bordes de controles → `#75877f` (3.65–3.80:1) | 6 |
| Pista apagada del interruptor → `#75877f` | 1 |
| Anillo de foco unificado → `#2e7560` (4.56–5.48:1 en superficies claras) | 10 |
| Estado del recordatorio `#657551` → `#586845` (5.37:1) | 1 |
| Foco claro `#e6f4ca` dentro del hero oscuro (≥ 3:1 sobre `#1f4e3b`) | 1 regla nueva |
| Nota flotante del hero: dentro de la columna de ilustración ≤ 900 px y oculta ≤ 480 px (texto decorativo repetido; a 12 px tapaba el botón) | 2 reglas nuevas |

## Medición en navegador (reejecución actual, no histórica)
**Entorno:** Google Chrome headless en Linux, `python3 -m http.server` sobre `app/`, service worker bloqueado, rutas Inicio, Mi guía, Rutinas, Biblioteca, Actividad y Ajustes, anchos 360 / 375 / 650 / 1280 px. Se cuentan elementos visibles con texto propio, excluyendo `aria-hidden` y `.sr-only`.

| Ancho | Textos visibles < 12 px (antes → después) | Tamaño mínimo | Campos < 16 px | Desbordamiento horizontal |
|---|---|---|---|---|
| 360 | 17–125 por vista → **0** | 6 px → **12 px** | 3 → **0** | no → no |
| 375 | 17–125 → **0** | 7 px → **12 px** | 3 → **0** | no → no |
| 650 | 17–125 → **0** | 7 px → **12 px** | 3 → **0** | no → no |
| 1280 | 15–126 → **0** | 7–9 px → **12 px** | 2–3 → **0** | no → no |

- **axe-core (WCAG 2.0/2.1/2.2 A y AA) a 375 y 1280 px, 6 vistas:** 2 nodos `color-contrast` → **0 violaciones**.
- **Solapamiento de la nota flotante con el botón del hero:** 320–851 px antes de ajustarla → 0 en 320, 360, 375, 414, 650, 851 y 1280 px; a 481–851 px el texto completo es visible.
- **Pruebas nativas:** `npm run check` → 72/72 PASS (69 previas + 3 nuevas) y `check:repository` PASS. Las 3 pruebas nuevas **fallan** con el `styles.css` de v1.12.0 y **pasan** con el corregido.

## Límites concretos
- No se probó con NVDA, VoiceOver, TalkBack, Safari, Firefox, zoom 200/400 % ni personas usuarias. Siguen pendientes Q02–Q06 del [PREFLIGHT-CHECKLIST](PREFLIGHT-CHECKLIST.md) y la revisión profesional Q15.
- El piso de 12 px cambia la densidad visual (más líneas, tarjetas algo más altas). Se revisaron capturas de Inicio y Mi guía a 375 px y del hero a 320, 375 y 851 px; las demás vistas se verificaron solo con métricas.
- `styles.css` conserva su estructura por capas de versiones anteriores. Consolidarla en un único archivo de tokens (UI_UX_STANDARD SYS-03) queda fuera de este cambio acotado.

## Decisión pendiente del responsable antes de desplegar
1. **Versión y caché.** Este cambio no modifica `1.12.0`. El service worker cachea `styles.css?v=1.12.0` en `pausa-shell-v1.12.0`, así que una instalación existente seguiría usando el CSS anterior hasta que cambie esa clave. Antes del despliegue hay que decidir: subir a `1.12.1` (paquetes, `sw.js`, `index.html`, `scripts/check-repository.mjs`) o mantener `1.12.0` y forzar la actualización de otra forma.
2. **Línea base de MK3.** MK3 congela v1.12.0 / `e4568010` como producto de referencia. Si se despliega esta corrección, hay que registrar la nueva línea base y repetir la verificación de despliegue antes de abrir P2.
