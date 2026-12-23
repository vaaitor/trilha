let S,tab='hoje',sel=0,month=new Date(),min5=false;
const $=document.getElementById('app'),today=()=>iso(new Date());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const id=()=>Math.random().toString(36).slice(2,9);
const habit=(name,min,days)=>({id:id(),name,min,why:'',days,since:today(),done:{},photo:''});
const step=(name,subs)=>({id:id(),name,subs:subs.map(t=>({id:id(),t,ok:false}))});
const fresh=()=>({start:'Eu hoje',goal:'Minha meta: ganhar mais dinheiro e viver melhor',review:'',
 habits:[habit('Treinar','5 minutos',[1,2,3,4,5]),habit('Ler','2 páginas',[0,1,2,3,4,5,6])],
 steps:[step('Organizar',['Escrever o que quero mudar','Anotar meus gastos']),step('Construir',['Escolher um projeto']),step('Crescer',['Repetir o que deu certo'])]});
const current=()=>S.steps.find(s=>!s.subs.length||s.subs.some(x=>!x.ok));
const ta=(f,v,extra='')=>`<textarea class="t" rows="1" data-f="${f}" ${extra} aria-label="editar texto">${esc(v)}</textarea>`;

function hoje(){
 const d=new Date(),cur=current(),sub=cur?.subs.find(x=>!x.ok),list=S.habits.filter(h=>due(h)),failed=list.filter(h=>!h.done[today()]&&failedLast(h));
 const mon=addDays(d,-((d.getDay()+6)%7));
 return `<h1>Hoje</h1><div class="sm">${d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</div>
 <div class="card big" style="margin-top:12px"><div>Seu próximo passo</div><b>${esc(sub?sub.t:'Adicione um passo no Fluxo')}</b>
 ${sub?`<button class="go" data-a="sub" data-s="${cur.id}" data-i="${sub.id}">Feito</button><div style="margin-top:12px;font-size:13px"><button data-a="min">${min5?'Vale só 5 minutos hoje. Comece agora.':'Dia difícil? Toque aqui'}</button></div>`:''}</div>
 ${failed.map(h=>`<div class="card alert"><b>Não falhe duas vezes:</b> ${esc(h.name)}${h.why?`<div>Seu porquê: ${esc(h.why)}</div>`:''}</div>`).join('')}
 <h2>Hábitos de hoje</h2>${list.map(h=>{const ok=h.done[today()];return `<div class="card"><div class="row"><button class="ck ${ok?'on':''}" data-a="hab" data-i="${h.id}" aria-label="marcar ${esc(h.name)}">${ok?'✓':''}</button><div class="grow"><b>${esc(h.name)}</b><div class="sm">${h.min?'mínimo: '+esc(h.min):''}</div></div></div>${h.photo?`<img class="ph" src="${h.photo}" alt="">`:''}</div>`}).join('')||'<div class="card sm">Hoje é folga.</div>'}
 <h2>Sua semana</h2><div class="card"><div class="week">${[0,1,2,3,4,5,6].map(i=>{const x=addDays(mon,i),l=S.habits.map(h=>status(h,x)),c=l.includes('x')?'r':l.includes('v')&&S.habits.every(h=>!due(h,x)||h.done[iso(x)])?'v':'f';return `<div class="${c} ${iso(x)===today()?'now':''}">${'STQQSSD'[i]}</div>`}).join('')}</div></div>
 ${d.getDay()===0?`<h2>Revisão de domingo</h2><textarea class="field" data-f="review" placeholder="O que funcionou? Qual é o próximo passo?">${esc(S.review)}</textarea>`:''}`;
}
function mes(){
 const h=S.habits[sel=Math.min(sel,S.habits.length-1)],y=month.getFullYear(),m=month.getMonth();
 let cells='',ok=0,no=0;
 if(h){for(let i=0;i<new Date(y,m,1).getDay();i++)cells+='<span></span>';
  for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n),s=status(h,d);if(s==='v')ok++;if(s==='x')no++;cells+=`<button data-a="day" data-d="${iso(d)}"><div class="${s==='x'?'r':s} ${iso(d)===today()?'now':''}">${n}</div></button>`}}
 return `<div class="row"><button class="x" data-a="mon" data-n="-1" aria-label="mês anterior">‹</button><h1 class="grow" style="text-align:center">${month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h1><button class="x" data-a="mon" data-n="1" aria-label="próximo mês">›</button></div>
 <div class="chips">${S.habits.map((x,i)=>`<button class="${i===sel?'on':''}" data-a="sel" data-n="${i}">${esc(x.name)}</button>`).join('')}<button data-a="newh">+ hábito</button></div>
 ${h?`<div class="card"><div class="cal">${[...'DSTQQSS'].map(c=>`<div class="hd">${c}</div>`).join('')}${cells}</div><div class="sm" style="text-align:center;margin-top:10px">Verde: fiz. Vermelho: não fiz. Toque num dia para corrigir.</div></div>
 <div class="card done" style="text-align:center">Feitos: ${ok} · Não feitos: ${no}</div>
 <h2>Editar hábito</h2><div class="card"><input class="field" data-f="hname" value="${esc(h.name)}" aria-label="nome"><input class="field" data-f="hmin" value="${esc(h.min)}" placeholder="Versão mínima (ex.: 2 páginas)"><textarea class="field" data-f="hwhy" placeholder="Por que eu quero isso?">${esc(h.why)}</textarea>
 <div class="sm" style="margin-top:10px">Dias da semana (o resto é folga)</div><div class="days">${[...'DSTQQSS'].map((c,i)=>`<button class="${h.days.includes(i)?'on':''}" data-a="wd" data-n="${i}">${c}</button>`).join('')}</div>
 <label class="add" style="text-align:center">${h.photo?'Trocar foto':'Escolher foto que me anima'}<input type="file" accept="image/*" data-f="photo" hidden></label>${h.photo?`<img class="ph" src="${h.photo}" alt="">`:''}<button class="add" data-a="delh">Apagar este hábito</button></div>`:''}`;
}
function fluxo(){
 const cur=current();
 return `<h1>Fluxo</h1><div class="sm">Toque num texto para editar.</div><div style="width:40%;margin-top:12px"><div class="node card">${ta('start',S.start)}</div></div><div class="arrow">↓</div>
 ${S.steps.map(s=>{const done=s.subs.length&&s.subs.every(x=>x.ok),c=done?'done':s===cur?'cur':'next';return `<div class="flow"><div class="node ${c}">${ta('step',s.name,`data-s="${s.id}"`)}<div style="font-size:12px">${done?'feito ✓':s===cur?'você está aqui':'depois'}</div><button data-a="dels" data-s="${s.id}" style="font-size:12px;opacity:.6">apagar</button></div><div class="line"></div><div class="subs">
 ${s.subs.map(x=>`<div class="pill"><button class="ck ${x.ok?'on':''}" data-a="sub" data-s="${s.id}" data-i="${x.id}" aria-label="marcar">${x.ok?'✓':''}</button><div class="grow">${ta('sub',x.t,`data-s="${s.id}" data-i="${x.id}"`)}</div><button class="x" data-a="delx" data-s="${s.id}" data-i="${x.id}" aria-label="apagar">×</button></div>`).join('')}
 <button class="add" data-a="newx" data-s="${s.id}">+ subtarefa</button></div></div><div class="arrow">↓</div>`}).join('')}
 <button class="add" data-a="news" style="margin:0 0 10px">+ etapa</button><div class="node goal">${ta('goal',S.goal)}</div>`;
}
function ajustes(){
 return `<h1>Avisos</h1><div class="card"><p>1. Toque em ativar e permita as notificações.<br>2. Copie o código.<br>3. No GitHub: Settings, Secrets and variables, Actions, New repository secret. Nome: <b>PUSH_CONFIG</b>. Cole o código.</p>
 <button class="go" data-a="push">Ativar notificações</button><textarea class="field" id="code" rows="4" readonly placeholder="O código aparece aqui. Não mande para ninguém.">${esc(S.push||'')}</textarea><button class="add" data-a="copy">Copiar código</button><button class="add" data-a="test">Testar aviso agora</button></div>
 <h2>Backup</h2><div class="card"><button class="add" data-a="bk">Copiar backup</button><textarea class="field" id="bk" rows="3" placeholder="Para restaurar, cole o backup aqui"></textarea><button class="add" data-a="rs">Restaurar</button></div>`;
}
function render(){
 $.innerHTML={hoje,mes,fluxo,ajustes}[tab]();
 document.getElementById('nav').innerHTML=[['hoje','Hoje'],['mes','Mês'],['fluxo','Fluxo'],['ajustes','Avisos']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-a="tab" data-n="${k}">${n}</button>`).join('');
}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function push(){
 if(await Notification.requestPermission()!=='granted')return alert('As notificações não foram permitidas.');
 const reg=await navigator.serviceWorker.ready;
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 const pub=await crypto.subtle.exportKey('raw',k.publicKey),prv=(await crypto.subtle.exportKey('jwk',k.privateKey)).d;
 await (await reg.pushManager.getSubscription())?.unsubscribe();
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub});
 S.push=JSON.stringify({sub,publicKey:b64(pub),privateKey:prv});
}
function shrink(file){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);res(c.toDataURL('image/jpeg',.75))};i.onerror=rej;i.src=URL.createObjectURL(file)})}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,s,i,n,d}=el.dataset,st=S.steps.find(x=>x.id===s),h=S.habits[sel];
 if(a==='tab'){tab=n;window.scrollTo(0,0)}
 else if(a==='sub'){const x=st.subs.find(x=>x.id===i);x.ok=!x.ok}
 else if(a==='hab'){const x=S.habits.find(x=>x.id===i);x.done[today()]?delete x.done[today()]:x.done[today()]=1}
 else if(a==='min')min5=true;
 else if(a==='sel')sel=+n;
 else if(a==='mon')month=new Date(month.getFullYear(),month.getMonth()+ +n,1);
 else if(a==='day'){if(d>today())return;if(h.done[d])delete h.done[d];else{h.done[d]=1}if(d<h.since)h.since=d}
 else if(a==='wd'){const k=+n;h.days=h.days.includes(k)?h.days.filter(x=>x!==k):[...h.days,k]}
 else if(a==='newh'){S.habits.push(habit('Novo hábito','',[0,1,2,3,4,5,6]));sel=S.habits.length-1}
 else if(a==='delh'){if(!confirm('Apagar o hábito e o histórico dele?'))return;S.habits.splice(sel,1);sel=0}
 else if(a==='news')S.steps.push(step('Nova etapa',['Nova subtarefa']));
 else if(a==='newx')st.subs.push({id:id(),t:'Nova subtarefa',ok:false});
 else if(a==='delx')st.subs=st.subs.filter(x=>x.id!==i);
 else if(a==='dels'){if(!confirm('Apagar a etapa?'))return;S.steps=S.steps.filter(x=>x!==st)}
 else if(a==='push'){try{await push()}catch(err){alert('Não deu para ativar: '+err.message)}}
 else if(a==='copy'){await navigator.clipboard.writeText(S.push||'');return}
 else if(a==='test'){const m=message(S),r=await navigator.serviceWorker.ready;r.showNotification(m.title,{body:m.body,image:m.image,icon:'icon-192.png'}).catch(()=>alert('Ative as notificações primeiro.'));return}
 else if(a==='bk'){await navigator.clipboard.writeText(JSON.stringify({...S,push:''}));alert('Backup copiado.');return}
 else if(a==='rs'){try{const v=JSON.parse(document.getElementById('bk').value);if(!Array.isArray(v.habits)||!Array.isArray(v.steps))throw 0;if(!confirm('Substituir os dados atuais?'))return;v.habits.forEach(x=>{if(!String(x.photo).startsWith('data:image/jpeg;base64,')||/["<>]/.test(x.photo))x.photo=''});S={...v,push:S.push}}catch{return alert('Backup inválido.')}}
 await save(S);render();
});
document.addEventListener('input',e=>{
 const {f,s,i}=e.target.dataset,v=e.target.value;if(!f||f==='photo')return;
 const st=S.steps.find(x=>x.id===s),h=S.habits[sel];
 if(f==='step')st.name=v;else if(f==='sub')st.subs.find(x=>x.id===i).t=v;else if(f[0]==='h')h[f.slice(1)]=v;else S[f]=v;
 save(S);
});
document.addEventListener('change',async e=>{
 if(e.target.dataset.f==='photo'&&e.target.files[0]){S.habits[sel].photo=await shrink(e.target.files[0]);await save(S);render()}
 else if(e.target.dataset.f==='hname')render();
});
load().then(v=>{S=v||fresh();save(S);render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)render()});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
