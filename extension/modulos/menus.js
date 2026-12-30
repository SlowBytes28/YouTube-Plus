// Menú de ajustes del reproductor:
//  · Pista de audio: solo la original y español.
//  · Subtítulos: solo Desactivados, español e inglés.
//  · Si «Iluminación cinemática» aparece activada, se apaga.
(() => {
  const FILTROS = [
    { panel: /pista de audio|audio track/i, deja: /original|espa[ñn]ol|spanish/i },
    { panel: /subt[ií]tulos|subtitles|captions/i, deja: /desactivad|^off$|espa[ñn]ol|spanish|ingl[eé]s|english/i }
  ];
  let vigilado = null, obs = null, ambientSet=false, route=location.pathname+location.search;
  const ambientLabel=/iluminaci[oó]n cinem[aá]tica|ambient mode/i;
  function newPage(){const next=location.pathname+location.search;if(next!==route){route=next;ambientSet=false;document.documentElement.removeAttribute('data-ytp-ambient-manual');}}
  document.addEventListener('yt-navigate-finish',newPage);
  document.addEventListener('click',e=>{const item=e.target.closest?.('.ytp-menuitem[role="menuitemcheckbox"]');if(e.isTrusted&&item&&ambientLabel.test(item.textContent)){ambientSet=true;document.documentElement.setAttribute('data-ytp-ambient-manual','');}},true);

  function filtrar(menu) {
    // Cada panel por separado: al volver atrás conviven un momento el submenú y el principal.
    for (const panel of menu.querySelectorAll('.ytp-panel')) {
      const titulo = panel.querySelector(':scope > .ytp-panel-header .ytp-panel-title, .ytp-panel-title')?.textContent || '';
      const f = FILTROS.find((x,i) => YTPlus.enabled(i===0?"filtrarAudio":"filtrarSub") && x.panel.test(titulo));
      panel.querySelectorAll('.ytp-panel-menu .ytp-menuitem').forEach((item) => {
        const texto = item.querySelector('.ytp-menuitem-label')?.textContent.trim() || '';
        let permitido = true;
        if(f && f===FILTROS[0]) permitido = (YTPlus.enabled('audioOriginal')&&/original/i.test(texto)) || (YTPlus.enabled('audioEspanol')&&/espa[ñn]ol|spanish/i.test(texto)) || (YTPlus.enabled('audioIngles')&&/ingl[eé]s|english/i.test(texto));
        if(f && f===FILTROS[1]) permitido = /desactivad|^off$/i.test(texto) || (YTPlus.enabled('subEspanol')&&/espa[ñn]ol|spanish/i.test(texto)) || (YTPlus.enabled('subIngles')&&/ingl[eé]s|english/i.test(texto));
        // Mantener siempre accesible la pista seleccionada y las opciones de volver/ajustes.
        const ocultar = !!f && !permitido && item.getAttribute('aria-checked')!=='true' && !/^(?:configuraci[oó]n|opciones|settings|options|auto.translate|traducci[oó]n autom[aá]tica)/i.test(texto);
        item.toggleAttribute("data-ytp-menu-hidden",ocultar);
      });
    }
    // Apagar una vez por visita. Si el usuario lo activa, se respeta hasta el siguiente vídeo.
    newPage();
    if(YTPlus.enabled('ambiente')&&!ambientSet){
      const item=[...menu.querySelectorAll('.ytp-menuitem[role="menuitemcheckbox"]')].find(x=>ambientLabel.test(x.textContent));
      if(item){ambientSet=true;if(item.getAttribute('aria-checked')==='true')item.click();}
    }
  }

  (window.YTPlus ??= { modulos: [] }).modulos.push({
    nombre: 'menus',
    aplicar() {
      const menu = document.querySelector('#movie_player .ytp-settings-menu');
      if (!menu) {obs?.disconnect();vigilado=null;return;}
      if(menu===vigilado){filtrar(menu);return;}
      obs?.disconnect();
      vigilado = menu;
      let pendiente = false;
      obs=new MutationObserver(() => {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => { pendiente = false; filtrar(menu); });
      });obs.observe(menu, { childList: true, subtree: true });filtrar(menu);
    }
  });
})();
