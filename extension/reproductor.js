// Preferencias por visita a un vídeo, sin interferir con cambios manuales posteriores.
(() => {
  const enabled=k=>document.documentElement.hasAttribute('data-ytp-'+k);
  const infoPista=t=>t&&Object.values(t).find(v=>v&&typeof v==='object'&&'isDefault' in v);
  let actual='', ruta='', player=null, timers=[], aplicados=new Set();
  function reset(p,id){actual=id;ruta=location.pathname+location.search;player=p;aplicados=new Set();}
  function ajustar(p,intento){
    const id=p.getVideoData?.()?.video_id;if(!id)return;
    if(p!==player||id!==actual||ruta!==location.pathname+location.search)reset(p,id);
    function una(k,fn){if(!enabled(k)||aplicados.has(k))return;try{if(fn())aplicados.add(k)}catch{}}
    una('volumen',()=>{if(typeof p.getDrcUserPreference!=='function'||typeof p.setDrcUserPreference!=='function')return false;if(p.getDrcUserPreference()!==0)p.setDrcUserPreference(0);return true});
    una('voz',()=>{if(typeof p.getVoiceBoostUserPreference!=='function'||typeof p.setVoiceBoostUserPreference!=='function')return false;if(p.getVoiceBoostUserPreference()!==0)p.setVoiceBoostUserPreference(0);return true});
    una('calidad1080',()=>{const niveles=p.getAvailableQualityLevels?.()||[];const q=['hd1080','hd720','large','medium','small','tiny'].find(x=>niveles.includes(x));if(!q||typeof p.setPlaybackQualityRange!=='function')return false;p.setPlaybackQualityRange(q,q);return true});
    una('autoplay',()=>{const control=p.querySelector('.ytp-autonav-toggle-button[aria-checked], .ytp-autonav-toggle-button [aria-checked], [data-tooltip-target-id="ytp-autonav-toggle-button"][aria-checked]');if(!control)return false;if(control.getAttribute('aria-checked')==='true')control.click();return true});
    una('audio',()=>{const pistas=p.getAvailableAudioTracks?.()||[];if(!pistas.length)return intento>=3;if(pistas.length===1&&intento<3)return false;const original=pistas.find(t=>infoPista(t)?.isDefault),actual=infoPista(p.getAudioTrack?.());if(original&&actual?.id!==infoPista(original).id&&typeof p.setAudioTrack==='function')p.setAudioTrack(original);return true});
    una('subtitulos',()=>{if(intento<1||typeof p.isSubtitlesOn!=='function'||typeof p.toggleSubtitlesOn!=='function')return false;if(p.isSubtitlesOn())p.toggleSubtitlesOn();return true});
  }
  function programar(){const p=document.getElementById('movie_player');if(!p?.getVideoData)return;timers.forEach(clearTimeout);timers=[200,1000,2400,5000].map((ms,i)=>setTimeout(()=>{if(p.isConnected)ajustar(p,i)},ms));}
  let enganchado=null;function enganchar(){const p=document.getElementById('movie_player');if(!p||p===enganchado)return programar();enganchado=p;p.addEventListener?.('onVideoDataChange',programar);programar()}
  document.addEventListener('yt-navigate-finish',()=>{const next=location.pathname+location.search;if(next!==ruta){actual='';aplicados.clear();}enganchar();});document.addEventListener('yt-player-updated',enganchar);window.addEventListener('ytplus-preferences',enganchar);enganchar();
})();
