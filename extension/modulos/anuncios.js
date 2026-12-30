// Plan B para anuncios que se cuelen (lo normal es que sin-anuncios.js los quite antes):
// mientras dura el anuncio, silencio + vídeo oculto, y «Saltar» en cuanto aparece.
// No se adelanta el anuncio a la fuerza: YouTube lo detecta y muestra el aviso de bloqueador.
// Los avisos de YouTube NUNCA se ocultan ni se cierran: el usuario debe verlos siempre.
(() => {
  const SALTAR = '.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button-container button, button[id^="skip-button"], .ytp-ad-overlay-close-button';
  let vigilado = null, obs=null;
  let enAnuncio = false, mutedPrevio = false, repaso = null;

  function revisar() {
    const p = vigilado;
    if (!p) return;
    const v = p.querySelector('video');
    const anuncio = YTPlus.enabled('anuncios') && (p.classList.contains('ad-showing') || p.classList.contains('ad-interrupting'));
    if (anuncio && v) {
      if (!enAnuncio) { mutedPrevio = v.muted; enAnuncio = true; }
      v.muted = true;
      p.querySelectorAll(SALTAR).forEach((b) => b.click());
      clearTimeout(repaso);
      repaso = setTimeout(revisar, 500);
    } else if (enAnuncio) {
      enAnuncio = false;
      clearTimeout(repaso);
      if (v) v.muted = mutedPrevio;
    }
  }


  (window.YTPlus ??= { modulos: [] }).modulos.push({
    nombre: 'anuncios',
    aplicar() {
      const p = document.getElementById('movie_player');
      if (p && p !== vigilado) {
        obs?.disconnect();clearTimeout(repaso);enAnuncio=false;
        vigilado = p;
        obs = new MutationObserver(revisar);obs.observe(p,{attributes:true,attributeFilter:['class']});
        revisar();
      } else if(p) revisar();
    }
  });
})();
