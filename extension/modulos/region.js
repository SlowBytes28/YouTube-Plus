// Aplica exclusivamente el selector de ubicación de contenido del menú nativo.
// No modifica IP, país de cuenta, idioma, pagos ni cookies de autenticación.
(()=>{
 const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
 const US=/^(?:estados unidos(?: de america)?|united states(?: of america)?|u\.s\.|usa)$/i;
 const LOCATION=/^(?:ubicacion|location|localizacion)(?:\s*:|\s*$)/;
 const POP='ytd-popup-container tp-yt-iron-dropdown:not([aria-hidden="true"]),ytd-popup-container ytd-multi-page-menu-renderer,ytd-popup-container tp-yt-paper-dialog';
 const ITEMS='ytd-compact-link-renderer,ytd-menu-service-item-renderer,ytd-menu-navigation-item-renderer,tp-yt-paper-item,yt-list-item-view-model,[role="menuitem"],[role="option"]';
 let running=false,attempted=false,manual=false,last=0;
 function visible(e){if(!e?.isConnected||e.closest('[hidden],[aria-hidden="true"]'))return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'}
 function itemText(e){const t=e.querySelector('#label,.item-title,.yt-core-attributed-string,yt-formatted-string');return norm(t?.textContent||e.getAttribute('aria-label')||e.textContent);}
 function find(pred){for(const p of document.querySelectorAll(POP)){if(!visible(p))continue;for(const e of p.querySelectorAll(ITEMS)){if(visible(e)&&pred(itemText(e),e))return e}}return null}
 function click(e){const target=e.querySelector('a#endpoint,button,[role="menuitem"],tp-yt-paper-item')||e;target.click()}
 function status(t){document.documentElement.setAttribute('data-ytp-region-status',t)}
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function poll(fn){for(let i=0;i<14;i++){if(manual||!YTPlus.enabled('regionUS'))return null;const e=fn();if(e)return e;await wait(150)}return null}
 function interacted(e){if(e.isTrusted)manual=true}
 async function apply(){if(running||attempted||!YTPlus.enabled('regionUS')||document.hidden)return;if(Date.now()-last<2000)return;try{if(Date.now()-Number(sessionStorage.getItem('ytp-region-pick')||0)<20000){attempted=true;return}}catch{};last=Date.now();const avatar=document.querySelector('button#avatar-btn,#avatar-btn[role="button"],ytd-topbar-menu-button-renderer #avatar-btn');if(!visible(avatar))return;running=true;manual=false;attempted=true;document.addEventListener('pointerdown',interacted,true);document.addEventListener('keydown',interacted,true);let opened=false;
  try{let loc=find(t=>LOCATION.test(t));if(!loc){if(avatar.getAttribute('aria-expanded')==='true'){status('menu-no-reconocido');return}avatar.click();opened=true;loc=await poll(()=>find(t=>LOCATION.test(t)));}if(!loc){status('sin-menu');return}const label=norm(loc.textContent||itemText(loc));if(/(?:estados unidos|united states)/.test(label)){status('estados-unidos');return}click(loc);const country=await poll(()=>find(t=>US.test(t)));if(!country){status('sin-opcion');return}if(manual)return;if(country.getAttribute('aria-selected')!=='true'&&country.getAttribute('aria-checked')!=='true'&&!country.hasAttribute('selected')&&!country.querySelector('[aria-selected="true"],[aria-checked="true"]')){try{sessionStorage.setItem('ytp-region-pick',String(Date.now()))}catch{}click(country);}status('solicitado-estados-unidos');opened=false;
  }finally{document.removeEventListener('pointerdown',interacted,true);document.removeEventListener('keydown',interacted,true);if(opened&&!manual&&visible(avatar)&&avatar.getAttribute('aria-expanded')==='true')avatar.click();running=false;}}
 (window.YTPlus??={modulos:[]}).modulos.push({nombre:'region',aplicar(){if(!YTPlus.enabled('regionUS')){attempted=false;return}if(!attempted&&!running)setTimeout(apply,1000)}});
})();
