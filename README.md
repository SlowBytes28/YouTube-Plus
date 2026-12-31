<p align="center"><img src="extension/icon128.png" width="82" alt="YouTube+"></p>
<h1 align="center">YouTube+</h1>
<p align="center">Personalizá YouTube a tu manera. Una extensión independiente, con una sola base de código para Firefox y Chromium.</p>

![Funciones de YouTube+: ajustes, apariencia y SponsorBlock](assets/overview.png)

## Descarga

[Ver todas las versiones en GitHub Releases](https://github.com/SlowBytes28/YouTube-Plus/releases)

[**YouTube+ clásica 2.2.2 — Chromium / Opera (ZIP)**](https://github.com/SlowBytes28/YouTube-Plus/releases/download/v2.2.2/YouTube-Plus-2.2.2-Chromium-CANDIDATO.zip) · Región EE. UU. sin abrir el menú de perfil, cinco logos conservados.

[**Firefox 2.2.2 — ZIP candidato para firma**](https://github.com/SlowBytes28/YouTube-Plus/raw/refs/heads/main/releases/YouTube-Plus-2.2.2-Firefox-CANDIDATO.zip) · Temporal; todavía no es un XPI firmado.

Se prepara el canal de actualizaciones firmado de GitHub; los usuarios de 2.2.1 tendrán que instalar una vez el nuevo XPI firmado cuando esté disponible.

### Versiones anteriores firmadas y de prueba

[**Firefox — YouTube+ 2.2.1 firmado por Mozilla (.xpi)**](https://github.com/SlowBytes28/YouTube-Plus/releases/download/v2.2.1/YouTube-Plus-2.2.1-Firefox-Firmado.xpi) · Instalación permanente, sin modo depuración.

[**YouTube+ 2.2.1 — ZIP multinavegador**](https://github.com/SlowBytes28/YouTube-Plus/releases/download/v2.2.1/YouTube-Plus-2.2.1-Multinavegador-TEST.zip)

Versión de prueba. Opera: interfaz, persistencia de ajustes, logos, panel y barra compacta comprobados por el usuario. Firefox: funcionamiento general comprobado en versiones anteriores. Chrome, Brave y Edge: compatibilidad objetivo, aún no verificados individualmente. Las funciones del reproductor dependen de la interfaz y disponibilidad de YouTube.

**Edición principal de tiendas:** [Plus Lab for YouTube™ 2.3.1](https://github.com/SlowBytes28/Plus-Lab) usa identidad propia, tiene su propio repositorio; la candidata 2.3.1 está preparada para actualizar las tiendas. [Ver Plus Lab y descargar el candidato](https://github.com/SlowBytes28/Plus-Lab). La edición GitHub conserva los cinco presets de logo originales. El XPI 2.2.1 fue aprobado por Mozilla; falta comprobar su instalación física.

## Qué incluye

- Barra lateral configurable, accesos a biblioteca, suscripciones nativas y Ajustes de YouTube+ en ambas guías.
- Panel integrado con categorías, búsqueda y selector de color, adaptado a tema claro y oscuro.
- Logo configurable, color fijo de progreso y arcoíris temporal con velocidad ajustable.
- Preferencias por vídeo: 1080p si está disponible, audio original, subtítulos, reproducción automática, iluminación ambiental, mejora de voz y volumen estable apagados por defecto.
- Aplica la región de contenido Estados Unidos mediante la preferencia local de YouTube, sin abrir el menú de perfil.
- SponsorBlock: marcas por categoría, omisión manual por defecto, salto automático opcional.
- Preferencias guardadas localmente, sin telemetría propia. Sin descargador de vídeo ni acceso a funciones de pago.

### Estilos de logo

![Cinco presets de logo para tema claro y oscuro](assets/logo-presets.png)

## Instalación

| Navegador | Instrucciones |
| --- | --- |
| Firefox (128+) | Descargá el [XPI firmado](https://github.com/SlowBytes28/YouTube-Plus/releases/download/v2.2.1/YouTube-Plus-2.2.1-Firefox-Firmado.xpi) → `about:addons` → engranaje → Instalar complemento desde archivo → seleccioná el XPI. |
| Chrome (111+) | Extraé el ZIP → `chrome://extensions` → Modo desarrollador → Cargar descomprimida → carpeta con `manifest.json`. |
| Brave | Mismo procedimiento en `brave://extensions`. |
| Opera / Opera GX | Mismo procedimiento en `opera://extensions`. |
| Edge | Mismo procedimiento en `edge://extensions`. |

Después recargá YouTube. Para actualizar y conservar ajustes en Chromium, extraé la versión nueva sobre la misma carpeta y pulsá Recargar en la extensión. No instales dos versiones a la vez.

### Tutoriales ilustrados

**Chromium / Opera · 2.2.2:**

![Guía ilustrada: YouTube+ clásica 2.2.2 para Chromium; extraer ZIP, cargar carpeta desde el modo desarrollador y recargar para actualizar.](assets/youtube-plus-chromium-instalacion.gif)

**Firefox · 2.2.1 firmado:**

![Guía ilustrada: instalar XPI firmado 2.2.1 desde about:addons; 2.2.2 aún candidato temporal.](assets/youtube-plus-firefox-instalacion.gif)

## Código y privacidad

La carpeta [extension/](extension/) es el código que contiene el ZIP. No requiere compilación. SponsorBlock consulta su API mediante un prefijo de cuatro caracteres del hash SHA-256 del identificador del vídeo, y comprueba la coincidencia localmente. La consulta requiere autorización en el navegador; el servidor recibe IP y prefijo. No se envían datos de cuenta ni el identificador completo.

[Política de privacidad](PRIVACY.md).

## Créditos

Proyecto independiente de SlowBytes28. No afiliado a Google, YouTube ni SponsorBlock. Los logotipos y las marcas de terceros conservan sus respectivos derechos; [créditos de logos](extension/CREDITOS-LOGOS.txt). El estilo Premium es decorativo y no concede ninguna suscripción. La integración de SponsorBlock utiliza su [API pública y datos bajo CC BY-NC-SA 4.0](https://github.com/ajayyy/SponsorBlock/wiki/Database-and-API-License), únicamente para uso no comercial. No incorpora el código de SponsorBlock.

La publicación no concede una licencia de redistribución para el código original ni para marcas de terceros. 
