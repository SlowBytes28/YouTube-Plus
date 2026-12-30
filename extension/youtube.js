// Un observador persistente y coalescido; YouTube redibuja también después de navegar.
(() => {
  const mods=window.YTPlus?.modulos||[];let timer=0;
  function aplicar(){timer=0;for(const m of mods){try{m.aplicar()}catch(e){console.warn('[YouTube+] '+m.nombre,e)}}}
  function programar(){if(!timer)timer=setTimeout(aplicar,120)}
  const obs=new MutationObserver(programar);
  obs.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href','hidden','dark','theme']});
  document.addEventListener('yt-navigate-finish',programar);document.addEventListener('yt-player-updated',programar);
  window.addEventListener('ytplus-preferences',aplicar);
  document.addEventListener('click',e=>{if(e.target.closest?.('#guide-button'))programar()},true);
  aplicar();
})();
