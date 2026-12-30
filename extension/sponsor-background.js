// API pública SponsorBlock; consultas de prefijos SHA-256, no IDs completos, sin telemetría.
const sbAPI=globalThis.browser||globalThis.chrome;
const SB_ORIGIN='https://sponsor.ajay.app/*';
const VALID=['sponsor','intro','outro','selfpromo','interaction','preview'];
const cache=new Map();
async function consultar(msg,sender){
 if(!sender?.url?.startsWith('https://www.youtube.com/')||!/^([a-f0-9]{4})$/.test(msg.prefix))return [];
 const {preferencias:p}=await sbAPI.storage.local.get('preferencias');if(p?.sponsorBlock===false||p?.activo===false)return [];
 if(!await sbAPI.permissions.contains({origins:[SB_ORIGIN]}))return [];try{const info=await sbAPI.runtime.getBrowserInfo?.();if(Number(info?.version?.split('.')[0])>=140&&!await sbAPI.permissions.contains({data_collection:['browsingActivity']}))return [];}catch{return [];}
 const cats=[...new Set((Array.isArray(msg.categories)?msg.categories:[]).filter(x=>VALID.includes(x)))].sort();if(!cats.length)return [];
 const key=msg.prefix+':'+cats.join(',');const old=cache.get(key);if(old&&Date.now()-old.at<300000)return old.data;
 const q=new URLSearchParams({categories:JSON.stringify(cats),actionTypes:JSON.stringify(['skip'])});const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);
 try{const r=await fetch('https://sponsor.ajay.app/api/skipSegments/'+msg.prefix+'?'+q,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:ctrl.signal});if(r.status===404)return [];if(!r.ok)return [];const data=await r.json();if(!Array.isArray(data))return [];const clean=data.slice(0,10000).filter(o=>/^[\w-]{11}$/.test(o.videoID||'')&&Array.isArray(o.segments)).map(o=>({videoID:o.videoID,segments:o.segments.slice(0,100).filter(s=>cats.includes(s.category)&&(!s.actionType||s.actionType==='skip')&&Array.isArray(s.segment)&&s.segment.length===2&&s.segment.every(Number.isFinite)&&s.segment[0]>=0&&s.segment[1]>s.segment[0]).map(s=>({category:s.category,segment:s.segment,videoDuration:s.videoDuration}))}));if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,{at:Date.now(),data:clean});return clean;}catch{return []}finally{clearTimeout(timer)}
}
sbAPI.runtime.onMessage.addListener((msg,sender,reply)=>{if(msg?.type!=='ytp-sponsor-query')return false;consultar(msg,sender).then(reply,()=>reply([]));return true;});

sbAPI.runtime.onMessage.addListener((msg,sender,reply)=>{if(msg?.type!=='ytp-open-options'||!sender?.url?.startsWith('https://www.youtube.com/'))return false;Promise.resolve(sbAPI.runtime.openOptionsPage()).then(()=>reply({ok:true}),()=>reply({ok:false}));return true;});

// Ajustes solicitados para esta revisión: conservar el resto y migrar una vez.
sbAPI.runtime.onInstalled.addListener(async()=>{try{const x=await sbAPI.storage.local.get(['preferencias','sponsorDefaults212']);if(x.sponsorDefaults212)return;const p={...(x.preferencias||{}),sponsorBlock:true,sponsorAuto:false,sponsorMarcas:true,sponsorPatrocinio:true,sponsorIntro:true,sponsorOutro:true,sponsorAutoPromo:true,sponsorInteraccion:true,sponsorPreview:true};await sbAPI.storage.local.set({preferencias:p,sponsorDefaults212:true});}catch{}});
