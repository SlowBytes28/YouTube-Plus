// YouTube+ · corre en el mundo de la página (MAIN) para leer la identidad real del
// canal renderizado, que un content script aislado no puede ver.
//
// Al ENTRAR en un canal desde fuera, abre directamente la pestaña «Vídeos».
// Pero si ya estás dentro del canal y clicas «Inicio» a propósito, se respeta:
// solo redirige la primera vez que llegas a cada canal, no cada vez que ves su raíz.
//
// Clave del arreglo: las pestañas (yt-tab-shape) NO tienen enlace; al clicarlas
// YouTube navega según el canal que tenga CARGADO en ese momento. Al pasar de un
// canal a otro hay un instante en que la URL ya es del canal nuevo pero el DOM sigue
// mostrando las pestañas del anterior; clicar «Vídeos» ahí te devuelve al canal
// anterior (el bug: «me carga los vídeos del primer canal»). Por eso solo redirigimos
// cuando el canal RENDERIZADO coincide con la URL. Esa identidad (handle + UC id) se
// lee de los propios datos del ytd-browse —de donde salen las pestañas—; se corre en
// MAIN porque esos datos (element.__data) son invisibles desde el mundo aislado, y
// window.ytInitialData NO vale: queda obsoleto al navegar dentro de YouTube.
(() => {
  const RAIZ = /^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)(\/featured)?\/?$/;
  const CANAL = /^\/(@[^/]+|channel\/[^/]+|c\/[^/]+|user\/[^/]+)/;
  const SEL = 'ytd-browse[page-subtype="channels"]:not([hidden])';
  let dentroDe = '';   // UC id del canal donde ya estábamos navegando
  let hecho = '';      // ruta raíz ya procesada, para no repetir el clic

  // ytd-browse activo (el visible; durante una transición el anterior queda [hidden]).
  const browseActivo = () =>
    document.querySelector(SEL) || document.querySelector('ytd-browse[page-subtype="channels"]');

  // Metadatos del canal realmente pintado (handle + UC id), de los datos del ytd-browse.
  function metaRenderizada() {
    const b = browseActivo();
    return b?.__data?.data?.metadata?.channelMetadataRenderer
        || b?.data?.metadata?.channelMetadataRenderer
        || null;
  }

  // ¿La URL apunta al mismo canal que está renderizado?
  function urlApunta(ruta, meta) {
    if (!meta) return false;
    const handle = (meta.vanityChannelUrl || '').split('/').pop().toLowerCase(); // "@handle"
    const ucid = (meta.externalId || '').toLowerCase();
    const seg = ruta.split('/').filter(Boolean);
    if (!seg.length) return false;
    if (seg[0] === 'channel') return !!ucid && (seg[1] || '').toLowerCase() === ucid;
    if (seg[0][0] === '@') return !!handle && seg[0].toLowerCase() === handle;
    // /c/ y /user/ (heredadas, poco frecuentes): confiamos en que canonical ya apunte al mismo UC.
    const canon = (document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '').toLowerCase();
    return !!ucid && canon.includes('/channel/' + ucid);
  }

  function revisar() {
    if(!document.documentElement.hasAttribute("data-ytp-canalvideos"))return;
    const ruta = location.pathname;
    const canal = ruta.match(CANAL)?.[1] || '';

    // Fuera de cualquier canal: olvidamos dónde estábamos.
    if (!canal) { dentroDe = ''; hecho = ''; return; }

    const meta = metaRenderizada();
    const idRender = (meta?.externalId || '').toLowerCase();

    // Subpágina del canal (/videos, /playlists, /about…): solo anotamos
    // en qué canal estamos; nunca redirige.
    if (!RAIZ.test(ruta)) { if (idRender) dentroDe = idRender; hecho = ''; return; }

    // Estamos en la raíz (Inicio) del canal.
    // Si las pestañas pintadas AÚN no son las de esta URL (el DOM todavía muestra el
    // canal anterior), esperamos: no tocamos nada hasta que carguen las correctas.
    if (!urlApunta(ruta, meta)) return;

    // Ya estábamos navegando por este mismo canal: el usuario ha clicado «Inicio»
    // a propósito, así que lo respetamos.
    if (idRender && idRender === dentroDe) return;
    if (hecho === ruta) return;

    const pestana = [...document.querySelectorAll(SEL + ' yt-tab-shape, ' + SEL + ' tp-yt-paper-tab')]
      .find((t) => /^(?:v[ií]deos|videos)$/i.test(t.textContent.trim()));
    if (!pestana) return;
    hecho = ruta;
    dentroDe = idRender || canal;
    (pestana.querySelector('[role="tab"]') || pestana).click();
  }

  // Autónomo (en MAIN no existe el bucle de youtube.js, que vive en el mundo aislado):
  // se vuelve a evaluar en cada navegación y durante unos segundos tras ella, mientras
  // el canal termina de montarse. El MutationObserver dispara DESPUÉS de que el DOM
  // cambie, así que las pestañas ya reflejan los datos del canal cuando lo leemos.
  let obs = null, fin = null, pendiente = false;
  function vigilar() {
    revisar();
    obs?.disconnect();
    clearTimeout(fin);
    obs = new MutationObserver(() => {
      if (pendiente) return;
      pendiente = true;
      setTimeout(() => { pendiente = false; revisar(); }, 150);
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    fin = setTimeout(() => obs.disconnect(), 8000);
  }

  document.addEventListener('yt-navigate-finish', vigilar);
  if (document.body) vigilar();
  else window.addEventListener('DOMContentLoaded', vigilar, { once: true });
})();
