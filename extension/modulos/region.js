// Preferencia de ubicación del contenido, sin abrir ni tocar el menú de perfil.
// Solo cambia gl en PREF de YouTube; no modifica autenticación, idioma, IP ni país de cuenta.
(()=>{
 const SAFE_ORIGIN='https://www.youtube.com';
 const GUARD='ytp-region-reload-v2';
 let attempted=false;
 function status(t){document.documentElement?.setAttribute('data-ytp-region-status',t)}
 function pref(){
   const values=document.cookie.split(/;\s*/).filter(s=>s.startsWith('PREF=')).map(s=>s.slice(5));
   // Si hay cookies ambiguas, no pisamos una preferencia de otro alcance.
   return values.length>1?null:(values[0]||'');
 }
 function withUS(value){
   const fields=value?value.split('&'):[];
   const locations=fields.filter(s=>s.startsWith('gl='));
   if(locations.length===1&&locations[0]==='gl=US')return value;
   return [...fields.filter(s=>!s.startsWith('gl=')),'gl=US'].join('&');
 }
 function pageRegion(){
   // El sitio incluye GL (ubicación efectiva) dentro de su configuración inicial.
   // No se ejecuta ni transmite contenido de los scripts: solo se extraen dos letras.
   for(const script of document.querySelectorAll('script:not([src])')){
     const s=script.textContent||'';
     if(!s.includes('ytcfg.set('))continue;
     const m=s.match(/"GL"\s*:\s*"([A-Z]{2})"/);
     if(m)return m[1];
   }
   return '';
 }
 function refreshIfNeeded(effective){
   if(!effective || effective==='US'||document.hidden)return;
   const path=location.pathname;
   if(!/^\/(?:$|@[^/]+(?:\/[^/]+)?$|channel\/[^/]+(?:\/[^/]+)?$|c\/[^/]+(?:\/[^/]+)?$|user\/[^/]+(?:\/[^/]+)?$|feed\/[^/]+$|results$)/.test(path))return;
   // No reiniciar un vídeo, ni reemplazar la ubicación explícita de una URL.
   if(document.querySelector('video')||new URL(location.href).searchParams.has('gl'))return;
   if(('hasFocus' in document)&&!document.hasFocus())return;
   try{
     if(Date.now()-Number(sessionStorage.getItem(GUARD)||0)<60000)return;
     sessionStorage.setItem(GUARD,String(Date.now()));
   }catch{return;}
   status('aplicada-recargando');
   location.reload();
 }
 function aplicar(){
   if(!YTPlus.enabled('regionUS')){attempted=false;status('desactivada');return}
   if(attempted||location.origin!==SAFE_ORIGIN)return;
   attempted=true;
   try{
     const before=pref();
     if(before===null){status('pref-ambigua');return}
     const after=withUS(before);
     if(before!==after){
       // Leer y modificar en la misma tarea; conservar los otros pares sin decodificar.
       document.cookie='PREF='+after+'; Domain=.youtube.com; Path=/; Max-Age=15552000; Secure; SameSite=Lax';
     }
     const saved=pref();
     if(saved===null||!saved.split('&').includes('gl=US')){status('preferencia-no-verificada');return}
     const effective=pageRegion();
     status(effective==='US'?'estados-unidos':'preferencia-guardada');
     refreshIfNeeded(effective);
   }catch{status('preferencia-no-disponible')}
 }
 // También se registra en document_idle en 2.3.x/2.2.x. Las nuevas preferencias
 // se leen en el content script aislado, no en el contexto de la página.
 (window.YTPlus??={modulos:[]}).modulos.push({nombre:'region',aplicar});
})();
