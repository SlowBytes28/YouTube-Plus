(() => {
  const {api,defaults,normalizar,temporales}=YTP_CONFIG;
  const defaultLook=()=>Object.fromEntries(temporales.map(k=>[k,defaults[k]]));let look=defaultLook(),saved={};
  let revision=0, prefs={...defaults,activo:false};
  function apply(v) {
    saved=v; prefs=normalizar({...v,...look}); const root=document.documentElement;
    if(!root) return;
    for(const [k,val] of Object.entries(prefs)) if(typeof val==='boolean')root.toggleAttribute('data-ytp-'+k.toLowerCase(),prefs.activo&&val);
    root.style.setProperty('--ytp-rainbow-duration',(prefs.rainbowSpeed*6)+'s');root.style.setProperty('--ytp-progress-color',prefs.colorProgreso);root.style.setProperty('--ytp-logo-color',prefs.colorIconoLogo);root.setAttribute('data-ytp-logo-preset',prefs.activo&&prefs.logo?prefs.logoPreset:'original');
    
    window.dispatchEvent(new Event('ytplus-preferences'));
  }
  globalThis.YTPlus ??= {modulos:[]};
  globalThis.YTPlus.enabled=k=>prefs.activo&&prefs[k]===true;
  const load=()=>{const current=++revision;api.storage.local.get('preferencias').then(v=>{if(current===revision)apply(v.preferencias||{});}).catch(()=>{if(current===revision)apply({...defaults,activo:false});});};
  const start=()=>load();
  if(document.documentElement)start();else new MutationObserver((_,obs)=>{if(document.documentElement){obs.disconnect();start();}}).observe(document,{childList:true});
  api.runtime.onMessage.addListener((msg,sender,reply)=>{if(sender.id!==api.runtime.id)return false;if(msg?.type==='ytp-look-get'){reply({...look});return false}if(msg?.type==='ytp-look-set'&&temporales.includes(msg.key)){look[msg.key]=normalizar({...defaults,[msg.key]:msg.value})[msg.key];apply(saved);reply({...look});return false;}if(msg?.type==='ytp-look-reset'){look=defaultLook();apply(saved);reply({...look});return false}return false});
  api.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.preferencias){revision++;apply(changes.preferencias.newValue||{});}});
})();
