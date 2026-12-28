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
// Um aviso por hábito. De manhã mostra o dia, à noite só o que falta.
function messages(S,now=new Date()){
 if(!S)return[{title:'Trilha',body:'Hora de ver o seu dia.',tag:'dia'}];
 const early=now.getHours()<15,open=S.habits.filter(h=>due(h,now)&&!h.done[iso(now)]);
 if(!open.length){const s=S.steps?.flatMap(x=>x.subs).find(x=>!x.ok);return[early&&s?{title:'Seu próximo passo',body:s.t,tag:'dia'}:{title:early?'Bom dia!':'Fechou o dia. Boa!',body:early?'Hoje não tem hábito marcado. Bom descanso.':'Tudo que era para hoje está feito.',tag:'dia'}]}
 return open.map(h=>{
  const fit=h.id===S.fit?.hid,min=h.min?'Mínimo: '+h.min+'.':'',why=h.why?' Lembra: '+h.why:'';
  const what=fit?([2,4].includes(now.getDay())?'Hoje é caminhada de 30 min.':'O treino de hoje está na aba Treino.')+(early?'':' '+min):min;
  return{title:failedLast(h)?'Não falhe duas vezes: '+h.name:early?'Hoje tem: '+h.name:'Falta marcar: '+h.name,body:(what+why).trim()||'Abra o Trilha e marque quando fizer.',image:h.photo||undefined,tag:h.id};
 });
}
const notify=(reg,S)=>Promise.all(messages(S).map(({title,...o})=>reg.showNotification(title,{...o,icon:'icon-192.png'})));
