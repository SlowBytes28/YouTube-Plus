// Reconoce enlaces y etiquetas exactas (interfaces de YouTube antiguas y nuevas).
// Nunca mueve elementos nativos. Los controles propios se distinguen por su atributo.
(() => {
  const GUIDE='ytd-guide-renderer,ytd-mini-guide-renderer,yt-guide-renderer,yt-mini-guide-renderer,#guide-content';
  const ROW='ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer,yt-guide-entry-renderer,yt-mini-guide-entry-renderer,yt-guide-entry-view-model,yt-navigation-item-view-model,ytd-guide-collapsible-entry-renderer';
  const SECTION='ytd-guide-section-renderer,ytd-guide-collapsible-section-entry-renderer,yt-guide-section-renderer,yt-guide-section-view-model';
  const labels=new Map(Object.entries({
    'inicio':'inicio','home':'inicio','shorts':'shorts','suscripciones':'suscripciones','subscriptions':'suscripciones','tu':'tu','you':'tu','mi canal':'tu','your channel':'tu','historial':'historial','history':'historial','listas de reproduccion':'listas','playlists':'listas','me gusta':'gustados','videos que me gustan':'gustados','liked videos':'gustados','ver mas tarde':'masTarde','watch later':'masTarde','mis videos':'misVideos','tus videos':'misVideos','your videos':'misVideos','descargas':'descargas','downloads':'descargas','explorar':'explorar','explore':'explorar','youtube labs':'labs','labs':'labs','ranking':'ranking','rankings':'ranking','charts':'ranking','membresias':'membresias','memberships':'membresias','premium':'masYoutube','youtube premium':'masYoutube','youtube music':'masYoutube','youtube kids':'masYoutube','configuracion':'ajustes','settings':'ajustes','ayuda':'ajustes','help':'ajustes','enviar comentarios':'ajustes','send feedback':'ajustes','historial de denuncias':'denuncias','report history':'denuncias'
  }));
  const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  function categoriaURL(a){
    if(!a?.getAttribute)return null;const href=a.getAttribute('href');if(!href||href==='#'||href.startsWith('javascript:'))return null;
    let u;try{u=new URL(href,location.origin)}catch{return null}
    const p=u.pathname.replace(/\/$/,'')||'/';const list=u.searchParams.get('list');
    if(u.hostname==='charts.youtube.com')return 'ranking';if(u.hostname==='studio.youtube.com')return 'misVideos';
    if(u.hostname!=='www.youtube.com'&&u.hostname!=='m.youtube.com')return /^(?:music\.youtube\.com|www\.youtubekids\.com|tv\.youtube\.com)$/.test(u.hostname)?'masYoutube':null;
    if(p==='/')return 'inicio';if(/^\/(?:shorts|feed\/shorts)(?:\/|$)/.test(p))return 'shorts';if(p==='/feed/subscriptions')return 'suscripciones';
    if(p==='/feed/you'||p==='/feed/library')return 'tu';if(p==='/feed/history')return 'historial';if(p==='/feed/playlists')return 'listas';
    if(p==='/playlist'&&list==='LL')return 'gustados';if(p==='/playlist'&&list==='WL')return 'masTarde';if(p==='/playlist')return 'listas';
    if(p==='/feed/downloads')return 'descargas';if(p==='/feed/my_videos'||p==='/my_videos')return 'misVideos';
    if(/^\/(?:@|channel\/|c\/|user\/)/.test(p))return 'canales';if(p==='/reporthistory')return 'denuncias';
    if(/^\/(?:labs|feed\/labs|new)(?:\/|$)/.test(p))return 'labs';if(/^\/(?:charts|ranking|feed\/charts)(?:\/|$)/.test(p))return 'ranking';if(/^\/(?:memberships|paid_memberships|feed\/memberships)(?:\/|$)/.test(p))return 'membresias';
    if(/^\/(?:account|settings|help|feedback)(?:\/|$)/.test(p))return 'ajustes';if(/^\/(?:premium|musicpremium)(?:\/|$)/.test(p))return 'masYoutube';
    if(/^\/(?:gaming|playables|feed\/(?:trending|storefront|news_destination|sports|podcasts|fashion|learning|music))/.test(p))return 'explorar';return null;
  }
  function categoria(row){
    const a=row.querySelector('a[href]')|| (row.matches?.('a[href]')?row:null);
    const label=row.querySelector?.('yt-formatted-string,.title,.guide-entry-title,.yt-core-attributed-string,[slot="title"]');
    // Los botones modernos no siempre tienen href. Prioriza el texto/ARIA exacto.
    for(const t of [row.getAttribute?.('aria-label'),row.getAttribute?.('title'),a?.getAttribute('title'),a?.getAttribute('aria-label'),label?.textContent,row.textContent]){const c=labels.get(norm(t));if(c)return c}
    return categoriaURL(a);
  }
  const directos=[
    ['historial','Historial','/feed/history','M4 4v5h5 M4.5 8.5a8 8 0 1 1-0.1 7 M12 7v5l3 2'],
    ['listas','Playlists','/feed/playlists','M3 6h14 M3 10h14 M3 14h8 M15 14l6 3-6 3z'],
    ['masTarde','Ver más tarde','/playlist?list=WL','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v5l4 2'],
    ['gustados','Me gusta','/playlist?list=LL','M8 10l4-7c2 0 2 2 1.5 5H19l1 2-2 8H8z M4 10h4v8H4z']
  ];
  const directKeys=new Set(directos.map(x=>x[0]));
  function accesos(anchor,active,compact=false,native=new Set()){
    const selected=directos.filter(([k])=>YTPlus.enabled(k)&&!native.has(k));
    const marker=compact?'data-ytp-mini-accesos':'data-ytp-accesos';
    let existing=[...document.querySelectorAll('['+marker+']')];let box=existing.shift();existing.forEach(x=>x.remove());
    if(!active||!anchor||!selected.length){box?.remove();return false;}
    if(!box){box=document.createElement('div');box.setAttribute(marker,'');box.setAttribute('role','group');box.setAttribute('aria-label','Accesos directos de biblioteca');}
    if(box.previousElementSibling!==anchor)anchor.after(box);
    const sig=selected.map(x=>x[0]).join(',');if(box.dataset.sig!==sig){box.dataset.sig=sig;box.replaceChildren();
      for(const [k,label,href,d]of selected){const a=document.createElement('a');a.href=href;a.title=label;a.dataset.ytpShortcut=k;const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);const text=document.createElement('span');text.textContent=label;a.append(svg,text);box.append(a);}
    }
    if(compact)return !!box.isConnected;
    // Alineación dinámica con el icono y texto de la fila nativa.
    try{const a=anchor.querySelector('a[href]')||anchor, ic=a.querySelector('yt-icon,yt-icon-shape,.guide-icon,svg'), lab=a.querySelector('yt-formatted-string,.title,.guide-entry-title,.yt-core-attributed-string');const b=box.getBoundingClientRect(),r=a.getBoundingClientRect(),i=ic?.getBoundingClientRect(),t=lab?.getBoundingClientRect();if(b.width&&i?.width){box.style.setProperty('--ytp-pad',Math.max(0,Math.min(28,i.left-b.left))+'px');box.style.setProperty('--ytp-icon',Math.max(18,Math.min(28,i.width))+'px');if(t?.width)box.style.setProperty('--ytp-gap',Math.max(8,Math.min(30,t.left-i.right))+'px');if(r.height>=30&&r.height<=64)box.style.setProperty('--ytp-row',r.height+'px');}const color=getComputedStyle(lab||a).color;if(color&&color!=='transparent')box.style.setProperty('--ytp-ink',color);}catch{}
    return !!box.isConnected;
  }
  function aplicar(){
    const active=document.documentElement.hasAttribute('data-ytp-activo');
    const candidates=new Set(), sections=new Set();
    for(const g of document.querySelectorAll(GUIDE)){
      for(const r of g.querySelectorAll(ROW))candidates.add(r);
      for(const a of g.querySelectorAll('a[href], [role="link"], [role="menuitem"]')) if(!a.closest(ROW)&&!a.closest('[data-ytp-accesos],[data-ytp-mini-accesos]')&&categoria(a))candidates.add(a);
      for(const s of g.querySelectorAll(SECTION))sections.add(s);
    }
    const classified=new Map();let mainAnchor=null, fallbackAnchor=null, miniAnchor=null, miniFallback=null;const miniNative=new Set();
    for(const row of candidates){
      let c=categoria(row);
      if(c==='canales'&&row.closest(SECTION)?.querySelector('a[href="/feed/you"],a[href="/feed/library"]'))c='tu';
      classified.set(row,c);
      if(!row.closest('ytd-mini-guide-renderer,yt-mini-guide-renderer')){if(c==='suscripciones')mainAnchor=row;if(c==='inicio'&&!fallbackAnchor)fallbackAnchor=row;}
      else if(c){miniNative.add(c);if(!miniFallback)miniFallback=row;if(c==='inicio')miniAnchor=row;}
      // No manejar el estado abierto/cerrado de listas o flechas: es propiedad de YouTube.
      row.toggleAttribute('data-ytp-hidden',active&&!!c&&!YTPlus.enabled(c));
    }
    const direct=accesos(fallbackAnchor||mainAnchor,active&&YTPlus.enabled('accesosDirectos'));
    accesos(miniAnchor||miniFallback,active&&YTPlus.enabled('accesosDirectos'),true,miniNative);
    // Solo ocultar la copia original cuando el enlace alternativo está realmente montado.
    if(direct)for(const [row,c] of classified){if(directKeys.has(c)&&!row.closest('ytd-mini-guide-renderer,yt-mini-guide-renderer'))row.toggleAttribute('data-ytp-hidden',true);}
    for(const sec of sections){
      const rows=[...sec.querySelectorAll(ROW)].filter(r=>classified.has(r));
      const hasNativeSubscription=YTPlus.enabled('suscripciones')&&!!sec.querySelector('a[href="/feed/subscriptions"]');
      sec.toggleAttribute('data-ytp-empty',active&&!hasNativeSubscription&&!sec.querySelector('[data-ytp-accesos]')&&rows.length>0&&rows.every(r=>r.hasAttribute('data-ytp-hidden')));
    }
  }
  (window.YTPlus??={modulos:[]}).modulos.push({nombre:'barra',aplicar});
})();
