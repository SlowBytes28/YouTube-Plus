// YouTube+ · corre dentro de la página antes que YouTube.
// Miniaturas originales: YouTube sirve versiones traducidas por idioma (vi_lc/ID/hq720_es.jpg)
// y variantes de prueba A/B (hq720_custom_2.jpg). Aquí se cambian por la original (vi/ID/hq720.jpg)
// directamente en los datos, antes de que la página los pinte.
(() => {
  const enabled=()=>document.documentElement?.hasAttribute("data-ytp-miniaturas") ?? false;
  const LOCALIZADA = /(i\.ytimg\.com\/)vi_lc(\/[\w-]{11}\/[a-z0-9]+)_[a-zA-Z]{2,3}(?:-[A-Za-z0-9]+)?(\.(?:jpg|webp))[^"\\]*/g;
  const PRUEBA = /(i\.ytimg\.com\/vi(?:_webp)?\/[\w-]{11}\/[a-z0-9]+)_custom_\d+(\.(?:jpg|webp))[^"\\]*/g;
  const hayQueCambiar = (t) => t.includes('vi_lc/') || t.includes('_custom_');
  const cambiar = (t) => t.replace(LOCALIZADA, '$1vi$2$3').replace(PRUEBA, '$1$2');

  // Primera carga: los datos vienen dentro del HTML (ytInitialData).
  let inicial = window.ytInitialData;
  try {
    Object.defineProperty(window, 'ytInitialData', {
      configurable: true,
      get: () => inicial,
      set: (v) => {
        try {
          const t = JSON.stringify(v);
          inicial = enabled() && hayQueCambiar(t) ? JSON.parse(cambiar(t)) : v;
        } catch { inicial = v; }
      }
    });
  } catch {}

  // Navegación dentro de YouTube y scroll infinito: respuestas de /youtubei/v1/…
  const ES_API = /\/youtubei\/v1\/(browse|next|search|get_watch|guide|reel)/;
  const fetchOriginal = window.fetch;
  window.fetch = async function (entrada) {
    const respuesta = await fetchOriginal.apply(this, arguments);
    const url = typeof entrada === 'string' ? entrada : entrada?.url || '';
    if (!enabled() || !ES_API.test(url)) return respuesta;
    try {
      const texto = await respuesta.clone().text();
      if (!hayQueCambiar(texto)) return respuesta;
      const nueva = new Response(cambiar(texto), { status: respuesta.status, statusText: respuesta.statusText, headers: respuesta.headers });
      Object.defineProperty(nueva, 'url', { value: respuesta.url });
      return nueva;
    } catch {
      return respuesta;
    }
  };
})();
