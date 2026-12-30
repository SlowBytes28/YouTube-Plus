// YouTube+ · respaldo de miniaturas.
// Cuando una miniatura no existe, i.ytimg.com NO devuelve 404: sirve un relleno gris de
// 120x90 que "carga" igual (por eso un onerror no lo caza). Eso deja la miniatura en gris,
// a veces al pasar a la versión original (miniaturas-originales.js). Aquí se detecta ese
// relleno por su tamaño exacto y se cambia por hqdefault (480x360), que existe siempre.
(() => {
  const RE = /^(https?:\/\/[^/]*\.ytimg\.com)\/vi(?:_webp)?\/([\w-]{11})\/([a-z0-9]+)(?:_custom_\d+)?\.(?:jpg|webp)/;

  function revisar(img) {
    if (!YTPlus.enabled("miniaturas") || !(img instanceof HTMLImageElement) || img.dataset.ytpFb) return;
    if (img.naturalWidth !== 120 || img.naturalHeight !== 90) return; // no es el relleno gris
    const m = img.src.match(RE);
    if (!m || m[3] === 'default' || m[3] === 'hqdefault') return;     // 'default' real también es 120x90
    img.dataset.ytpFb = '1';
    img.src = `https://i.ytimg.com/vi/${m[2]}/hqdefault.jpg`;
  }

  const barrer = () => { for (const i of document.images) if (i.complete) revisar(i); };

  document.addEventListener('load', (e) => revisar(e.target), true); // cada miniatura nueva al cargar
  document.addEventListener('yt-navigate-finish', () => setTimeout(barrer, 500));
  barrer();
})();
