// YouTube+ · corre dentro de la página antes que YouTube.
// Quita los anuncios de los datos de cada vídeo antes de que el reproductor los lea
// (el mismo método que uBlock): así no hay anuncio que saltar ni nada que YouTube detecte.
(() => {
  const enabled=()=>document.documentElement?.hasAttribute("data-ytp-anuncios") ?? false;
  const CAMPOS = ['adPlacements', 'adSlots', 'playerAds', 'adBreakHeartbeatParams'];

  // Devuelve true si ha quitado algo. Admite objeto o lista (get_watch devuelve [ {playerResponse}, … ]).
  function limpiar(o) {
    if (!o || typeof o !== 'object') return false;
    if (Array.isArray(o)) return o.map(limpiar).some(Boolean);
    let quitado = false;
    for (const c of CAMPOS) if (c in o) { delete o[c]; quitado = true; }
    if (o.playerResponse) quitado = limpiar(o.playerResponse) || quitado;
    return quitado;
  }

  // 1) Primer vídeo que se abre directamente (viene dentro del HTML de la página).
  let inicial = window.ytInitialPlayerResponse;
  try {
    Object.defineProperty(window, 'ytInitialPlayerResponse', {
      configurable: true,
      get: () => inicial,
      set: (v) => { if(enabled()) limpiar(v); inicial = v; }
    });
  } catch {}

  // 2) Vídeos que se abren navegando dentro de YouTube (/youtubei/v1/get_watch, o player/next en versiones anteriores).
  const ES_PLAYER = /\/youtubei\/v1\/(player|next|get_watch)\b/;
  const fetchOriginal = window.fetch;
  window.fetch = async function (entrada, opciones) {
    const respuesta = await fetchOriginal.apply(this, arguments);
    const url = typeof entrada === 'string' ? entrada : entrada?.url || '';
    if (!enabled() || !ES_PLAYER.test(url)) return respuesta;
    try {
      const datos = await respuesta.clone().json();
      if (!limpiar(datos)) return respuesta;
      const nueva = new Response(JSON.stringify(datos), { status: respuesta.status, statusText: respuesta.statusText, headers: respuesta.headers });
      Object.defineProperty(nueva, 'url', { value: respuesta.url });
      return nueva;
    } catch {
      return respuesta;
    }
  };
})();
