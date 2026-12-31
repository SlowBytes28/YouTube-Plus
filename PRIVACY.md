# Política de privacidad — YouTube+

Actualizada: 30 de diciembre de 2026.

YouTube+ es una extensión independiente de SlowBytes28 para personalizar la interfaz y reproducción en www.youtube.com. No está afiliada a Google, YouTube ni SponsorBlock.

## Datos que usa

La extensión lee información de la página de YouTube, como el vídeo actual, los datos de reproducción, la interfaz y las preferencias necesarias para mostrar controles y aplicar tus ajustes. El trabajo se realiza en el navegador. Las preferencias se guardan mediante el almacenamiento local de la extensión y no se sincronizan con un servidor propio. No se añade telemetría, publicidad propia ni seguimiento del usuario.

## SponsorBlock (opcional)

SponsorBlock está habilitado como preferencia inicial, pero las consultas externas requieren autorización del usuario para el dominio sponsor.ajay.app y, en Firefox cuando corresponda, para el tipo de datos de actividad de navegación. Cuando se autoriza la función, la extensión calcula un hash SHA-256 del identificador del vídeo y solicita únicamente sus cuatro primeros caracteres, junto con las categorías de segmentos seleccionadas. Filtra las coincidencias localmente; no envía el identificador completo, credenciales, cookies de cuenta ni votos. El servicio externo puede conocer la dirección IP, el prefijo consultado, las categorías y el momento de la consulta. Su tratamiento depende de [SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). Las consultas son HTTPS. Hay una caché temporal en memoria de hasta 32 respuestas, con vigencia de cinco minutos para reutilización de resultados.

Puedes desactivar SponsorBlock desde Ajustes de YouTube+ o revocar su permiso en el navegador. Desactivar la extensión interrumpe sus funciones. Restablecer borra las preferencias modificadas sustituyéndolas por los valores predeterminados; desinstalar elimina el almacenamiento local de la extensión conforme a las opciones del navegador. Los distintos sitios web y navegadores aplican sus propias políticas; YouTube+ no controla sus datos.

## Permisos

- storage: preferencias locales.
- https://www.youtube.com/*: aplicar ajustes a YouTube y comunicarse con la pestaña activa de ese sitio.
- https://sponsor.ajay.app/* (opcional): consultas de segmentos de SponsorBlock.

No se venden datos ni se emplean para publicidad o perfiles. No se habilitan funciones de pago ni se recopilan contraseñas.

## Contacto

Consultas y reportes: https://github.com/SlowBytes28/YouTube-Plus/issues. No incluyas credenciales, datos de cuenta o información de navegación privada en un reporte público.

Esta política describe la versión 2.2.1 y deberá actualizarse si cambian las funciones o el tratamiento de datos.

### Ubicación de contenido opcional

Si la opción de región de Estados Unidos está activada, la extensión cambia únicamente el campo `gl` de la preferencia local `PREF` de YouTube. Conserva los demás campos y no accede ni transmite cookies de autenticación; no cambia el país de la cuenta, la IP ni el idioma.
