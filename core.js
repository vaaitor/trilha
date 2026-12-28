// Dados e regras, usados pela tela e pelas notificações
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
function idb(mode,fn){return new Promise((res,rej)=>{const o=indexedDB.open('trilha',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const t=o.result.transaction('kv',mode),r=fn(t.objectStore('kv'));t.oncomplete=()=>{o.result.close();res(r.result)};t.onerror=()=>rej(t.error)}})}
const load=()=>idb('readonly',s=>s.get('state'));
const save=v=>idb('readwrite',s=>s.put(v,'state'));
// 'v' feito, 'x' não feito, 'f' folga, '' ainda aberto ou antes de existir
function status(h,d,today=new Date()){const k=iso(d);if(h.done[k])return 'v';if(k<h.since||k>iso(today))return '';if(!h.days.includes(d.getDay())||h.rest?.[k])return 'f';return k===iso(today)?'':'x'}
const due=(h,d=new Date())=>h.days.includes(d.getDay())&&!h.rest?.[iso(d)];
function failedLast(h){for(let i=1;i<8;i++){const d=addDays(new Date(),-i);if(iso(d)<h.since)return false;const s=status(h,d);if(s==='v')return false;if(s==='x')return true}return false}
function message(S){
 if(!S)return{title:'Trilha',body:'Hora de ver o seu dia.'};
 const open=S.habits.filter(h=>due(h)&&!h.done[iso(new Date())]);
 const failed=open.find(failedLast);
 if(failed)return{title:'Não falhe duas vezes',body:failed.name+' ficou em vermelho. Hoje é dia de voltar, nem que seja o mínimo'+(failed.min?': '+failed.min:'')+'.'+(failed.why?' Lembra: '+failed.why:''),image:failed.photo};
 if(open.length)return{title:'Falta marcar hoje',body:open.map(h=>h.name).join(', '),image:open.find(h=>h.photo)?.photo};
 return{title:'Fechou o dia. Boa!',body:'Tudo que era para hoje está feito.'};
}
