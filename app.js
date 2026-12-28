let S,tab='trilha',sel=0,ed='',month=new Date(),min5=false;
const $=document.getElementById('app'),today=()=>iso(new Date());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const id=()=>Math.random().toString(36).slice(2,9);
const habit=(name,min,days)=>({id:id(),name,min,why:'',days,since:today(),done:{},photo:'',time:'20:00'});
const step=(name,subs)=>({id:id(),name,subs:subs.map(t=>({id:id(),t,ok:false}))});
const fresh=()=>({start:'Eu hoje',goal:'Minha meta: ganhar mais dinheiro e viver melhor',review:'',
 habits:[habit('Treinar','5 minutos',[1,2,3,4,5]),habit('Ler','2 páginas',[0,1,2,3,4,5,6])],
 steps:[step('Organizar',['Escrever o que quero mudar','Anotar meus gastos']),step('Construir',['Escolher um projeto']),step('Crescer',['Repetir o que deu certo'])]});
const current=()=>S.steps.find(s=>!s.subs.length||s.subs.some(x=>!x.ok));
const ta=(f,v,extra='')=>`<textarea class="t" rows="1" data-f="${f}" ${extra} aria-label="editar texto">${esc(v)}</textarea>`;

// ---- Trilha: 4 semanas de caminho, contadas a partir da segunda-feira em que ela começou ----
const WK=[['Floresta','🌲'],['Lago','🏞️'],['Outono','🍂'],['Neve','❄️']],EL=['árvore','pedras','laguinho','lamparina','flores'],ELS={treino:1,caminhada:1,ler:0,agua:2,dormir:3,estudar:4,mente:4,comer:4,dinheiro:1,outro:4};
const noon=k=>new Date(k+'T12:00'),monday=d=>addDays(d,-((d.getDay()+6)%7));
const elOf=h=>h.el??ELS[kindOf(S,h,new Date())[0]]??4,icOf=(h,d=new Date())=>kindOf(S,h,d)[1];
const dayIx=(d=new Date())=>Math.round((noon(iso(d))-noon(S.trail))/864e5),turn=()=>Math.floor(dayIx()/28),dayAt=(i,t=turn())=>addDays(noon(S.trail),t*28+i);
// Feitos e não feitos; hoje só entra quando já foi feito
function score(a,b,hs=S.habits){let v=0,x=0;for(let d=a;iso(d)<=iso(b)&&iso(d)<=today();d=addDays(d,1))hs.forEach(h=>{const s=status(h,d);if(s==='v')v++;if(s==='x')x++});return{v,x,n:v+x,p:v+x?Math.round(v/(v+x)*100):0}}
const meter=(v,c='#4fae78')=>`<div class="bar"><i style="width:${Math.min(100,v)}%;background:${c}"></i></div>`;
let look=-1,listOpen=false,farV=false,ready=0;
function start3d(){
 if(ready)return;ready=1;const s=document.createElement('script');s.src='trilha3d.js';
 s.onload=()=>{if(window.Trilha3D?.erro)return no3d();ready=2;Trilha3D.abre(document.getElementById('cena'),{dia:i=>{look=i===dayIx()%28?-1:i;trailUI()},semana:showWeek,fecha:()=>setList(false),longe:v=>{if(v!==farV){farV=v;if(v)setList(false);trailUI()}}});feed();render()};
 s.onerror=no3d;document.head.append(s);
}
function no3d(){ready=3;document.body.classList.add('sem3d');listOpen=true;render()}
function feed(){
 if(ready!==2)return;const t=turn(),n=dayIx()%28,h=new Date().getHours(),list=[];
 for(let i=0;i<=n;i++){const d=dayAt(i,t),f=S.habits.filter(x=>x.done[iso(d)]).map(x=>({id:x.id,el:elOf(x)}));list.push({feitos:f,falhou:!f.length&&i<n&&S.habits.some(x=>status(x,d)==='x')})}
 Trilha3D.dados(list,n,h>=5&&h<12?0:h>=12&&h<18?1:2,t);
}
function setList(v){listOpen=v;window.Trilha3D?.lista?.(v);trailUI()}
function trilha(){return `<div class="hud"><button id="wk" data-a="mes3"></button><button id="alto" data-a="alto"></button></div><section id="card"><button id="hd" data-a="lista"><i></i></button><div class="row"><b class="grow" id="ttl"></b><button class="lk" id="bk" data-a="volta">Voltar para hoje</button></div><div id="ics"></div><div id="rows"></div></section>`}
function trailUI(){
 const c=document.getElementById('card');if(!c)return;
 const n=dayIx()%28,i=look<0?n:look,d=dayAt(i),old=i!==n,next=i>n,w=Math.floor(i/7),sc=score(dayAt(w*7),dayAt(w*7+6));
 const hs=S.habits.filter(h=>h.done[iso(d)]||due(h,d)&&(!old||iso(d)>=h.since)),ok=hs.filter(h=>h.done[iso(d)]);
 document.getElementById('wk').innerHTML=`<b>Semana ${w+1}</b><span>${WK[w][1]} ${WK[w][0]}${sc.n?' · '+sc.p+'%':''}</span>`;
 const al=document.getElementById('alto');al.textContent=farV?'Ver de perto':'Ver do alto';al.hidden=ready!==2;
 c.classList.toggle('open',listOpen);document.getElementById('hd').setAttribute('aria-label',listOpen?'Fechar a lista':'Abrir a lista');document.getElementById('hd').setAttribute('aria-expanded',listOpen);
 const lab=old?d.toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,''):'Hoje';
 document.getElementById('ttl').textContent=next?lab+': ainda vem':hs.length?`${lab}: ${ok.length} de ${hs.length}`:lab+': folga';
 document.getElementById('bk').hidden=!old;const foc=document.activeElement?.dataset?.i;
 document.getElementById('ics').innerHTML=(next?[]:hs).map(h=>`<button data-a="hab" data-i="${h.id}" ${old?'disabled':''} aria-pressed="${!!h.done[iso(d)]}" aria-label="${esc(h.name)}">${icOf(h,d)}</button>`).join('')+(old?'':'<button class="plus" data-a="newh" aria-label="criar hábito">+</button>');
 document.getElementById('rows').innerHTML=(next?'<p class="sm">Esse ponto ainda está no caminho.</p>':hs.map(h=>{const p=score(dayAt(w*7),dayAt(w*7+6),[h]),on=!!h.done[iso(d)];return `<div class="hrow"><button class="ck ${on?'on':''}" data-a="hab" data-i="${h.id}" ${old?'disabled':''} aria-pressed="${on}" aria-label="marcar ${esc(h.name)}">${on?'✓':''}</button><div class="grow"><div class="row"><b class="grow">${icOf(h,d)} ${esc(h.name)}</b><span class="sm">${p.v} de ${p.n} na semana</span></div>${meter(p.p)}<div class="sm">${!old&&!on&&failedLast(h)?'Ontem não deu. Hoje, faz o mínimo'+(h.min?': '+esc(h.min):'')+'.':(h.min&&!on?'mínimo: '+esc(h.min)+' · ':'')+'na trilha: '+EL[elOf(h)]}</div></div>${h.id===S.fit.hid&&!old?'<button class="lk" data-a="tab" data-n="treino">ver ›</button>':''}</div>`}).join(''))+(old&&!next?'<p class="sm">Para corrigir um dia, use a aba Mês.</p>':'');
 if(foc)c.querySelector(`[data-i="${CSS.escape(foc)}"]`)?.focus();
}
function modal(h){const el=document.getElementById('pop')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'pop'}));el.innerHTML=`<div class="veil"><div class="box" role="dialog" aria-modal="true">${h}<button class="go" style="margin-top:16px" data-a="popx">Continuar</button></div></div>`;el.querySelector('.go').focus()}
const line=(n,t,p)=>`<div class="row" style="margin-top:10px;text-align:left"><span class="grow">${n}</span><span style="font-weight:650">${t}</span></div>${meter(p,'#f6cd78')}`;
function showWeek(w,t=turn(),done){
 const a=dayAt(w*7,t),b=dayAt(w*7+6,t),x=score(a,b);
 if(w>3)return showMonth();
 if(!x.n)return modal(`<div class="bigic">${WK[w][1]}</div><b>${WK[w][0]}</b><div class="sm2">${iso(a)>today()?'Você chega aqui dia '+a.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})+'.':'Nada marcado nessa semana.'}</div>`);
 modal(`<div class="bigic">${WK[w][1]}</div><div class="sm2">${done?'Você atravessou':'Semana '+(w+1)}</div><b>${WK[w][0]}</b><div class="pc">${x.p}%</div>${S.habits.map(h=>{const p=score(a,b,[h]);return p.n?line(icOf(h)+' '+esc(h.name),p.v+' de '+p.n,p.p):''}).join('')}`);
}
function showMonth(t=turn(),done){
 const x=score(dayAt(0,t),dayAt(27,t)),left=27-dayIx()%28;
 modal(`<div class="sm2">${done?'Trilha completa':'Sua trilha até agora'}</div><div class="pc">${x.n?x.p+'%':'Começando'}</div>${WK.map(([n,ic],w)=>{const p=score(dayAt(w*7,t),dayAt(w*7+6,t));return line(ic+' '+n,p.n?p.p+'%':'a caminho',p.p)}).join('')}<div class="rw">${done?'🎁 Recompensa: chapéu novo na próxima trilha':`🎁 No fim da trilha: chapéu novo<div class="sm2">${left?(left===1?'Falta 1 dia':'Faltam '+left+' dias'):'É hoje!'}</div>`}</div>`);
}
// Ao entrar numa semana nova, mostra o resumo da que passou
async function milestone(){const w=Math.floor(dayIx()/7);if((S.wkSeen??-1)>=w)return;const p=w-1;S.wkSeen=w;await save(S);if(p<0||pop)return;const t=Math.floor(p/4);if(p%4===3)showMonth(t,true);else if(score(dayAt(p%4*7,t),dayAt(p%4*7+6,t)).n)showWeek(p%4,t,true)}

function mes(){
 sel=Math.min(sel,S.habits.length-1);const h=S.habits[sel],y=month.getFullYear(),m=month.getMonth(),hs=h?[h]:S.habits;let cells='';
 for(let i=0;i<new Date(y,m,1).getDay();i++)cells+='<span></span>';
 for(let n=1;n<=new Date(y,m+1,0).getDate();n++){const d=new Date(y,m,n),l=hs.map(x=>status(x,d)),v=l.includes('v'),x=l.includes('x'),c=v&&x?'p':v?'v':x?'r':l.includes('f')&&!l.includes('')?'f':'',cls=`${c} ${iso(d)===today()?'now':''}`;cells+=h?`<button data-a="day" data-d="${iso(d)}"><div class="${cls}">${n}</div></button>`:`<div class="${cls}">${n}</div>`}
 const t=score(new Date(y,m,1,12),new Date(y,m+1,0,12),hs);
 return `<div class="row"><button class="x" data-a="mon" data-n="-1" aria-label="mês anterior">‹</button><h1 class="grow" style="text-align:center">${month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h1><button class="x" data-a="mon" data-n="1" aria-label="próximo mês">›</button></div>
 <div class="chips">${S.habits.map((x,i)=>`<button class="${i===sel?'on':''}" data-a="sel" data-n="${i}">${icOf(x)} ${esc(x.name)}</button>`).join('')}${S.habits.length>1?`<button class="${sel<0?'on':''}" data-a="sel" data-n="-1">Todos</button>`:''}</div>
 <div class="card"><div class="cal">${[...'DSTQQSS'].map(c=>`<div class="hd">${c}</div>`).join('')}${cells}</div></div>
 <div class="card row"><div class="pc">${t.n?t.p+'%':'–'}</div><div class="grow">${t.v} ${t.v===1?'feito':'feitos'}, ${t.x} não ${t.x===1?'feito':'feitos'}<div class="sm">${h?'Verde: fiz. Vermelho: não fiz. Toque num dia para corrigir.':'Verde: fiz tudo. Dourado: fiz parte. Vermelho: não fiz.'}</div></div></div>`;
}
function editor(h){
 return `<div class="row"><button class="x" data-a="edx" aria-label="voltar">‹</button><h1 class="grow">Editar hábito</h1></div><div class="card"><input class="field" data-f="hname" value="${esc(h.name)}" aria-label="nome"><input class="field" data-f="hmin" value="${esc(h.min)}" placeholder="Versão mínima (ex.: 2 páginas)"><textarea class="field" data-f="hwhy" placeholder="Por que eu quero isso?">${esc(h.why)}</textarea>
 <div class="sm" style="margin-top:14px">Dias da semana (o resto é folga)</div><div class="days">${[...'DSTQQSS'].map((c,i)=>`<button class="${h.days.includes(i)?'on':''}" data-a="wd" data-n="${i}">${c}</button>`).join('')}</div>
 <div class="sm" style="margin-top:14px">O que nasce na trilha quando você faz</div><div class="chips">${['🌸 árvore','🪨 pedras','💧 laguinho','🏮 lamparina','🌷 flores'].map((t,i)=>`<button class="${elOf(h)===i?'on':''}" data-a="el" data-n="${i}">${t}</button>`).join('')}</div>
 <label class="add" style="text-align:center">${h.photo?'Trocar foto':'Escolher foto que me anima'}<input type="file" accept="image/*" data-f="photo" hidden></label>${h.photo?`<img class="ph" src="${h.photo}" alt="">`:''}<button class="add" data-a="delh">Apagar este hábito</button></div><button class="go" style="width:100%" data-a="edx">Pronto</button>`;
}
function fluxo(){
 const cur=current();
 return `<h1>Fluxo</h1><div class="sm">Toque num texto para editar.</div><div style="width:40%;margin-top:12px"><div class="node card">${ta('start',S.start)}</div></div><div class="arrow">↓</div>
 ${S.steps.map(s=>{const done=s.subs.length&&s.subs.every(x=>x.ok),c=done?'done':s===cur?'cur':'next';return `<div class="flow"><div class="node ${c}">${ta('step',s.name,`data-s="${s.id}"`)}<div style="font-size:12px">${done?'feito ✓':s===cur?'você está aqui':'depois'}</div><button data-a="dels" data-s="${s.id}" style="font-size:12px;opacity:.6">apagar</button></div><div class="line"></div><div class="subs">
 ${s.subs.map(x=>`<div class="pill"><button class="ck ${x.ok?'on':''}" data-a="sub" data-s="${s.id}" data-i="${x.id}" aria-label="marcar">${x.ok?'✓':''}</button><div class="grow">${ta('sub',x.t,`data-s="${s.id}" data-i="${x.id}"`)}</div><button class="x" data-a="delx" data-s="${s.id}" data-i="${x.id}" aria-label="apagar">×</button></div>`).join('')}
 <button class="add" data-a="newx" data-s="${s.id}">+ subtarefa</button></div></div><div class="arrow">↓</div>`}).join('')}
 <button class="add" data-a="news" style="margin:0 0 10px">+ etapa</button><div class="node goal">${ta('goal',S.goal)}</div>`;
}
const GH='https://github.com/vaaitor/trilha/',DEF='08:00 12345\n20:00 0123456\n21:00 0123456';
let pop='',polling=0,peekN=-1;
const daysTxt=ds=>{const k=[...ds].sort().join('');return k==='0123456'?'todos os dias':k==='12345'?'segunda a sexta':k?[...k].map(i=>['dom','seg','ter','qua','qui','sex','sáb'][i]).join(', '):'nenhum dia'};
const saveUrl=()=>GH+'issues/new?title='+encodeURIComponent('Horários do Trilha')+'&body='+encodeURIComponent(sched(S)||'nenhum');
const synced=()=>(S.synced??DEF)===sched(S);
function timeRow(icon,name,sub,t,k){return `<div class="card row"><div class="ic">${icon}</div><button class="grow lt" ${k==='night'?'disabled':`data-a="edit" data-i="${k}"`}><b>${esc(name)}</b><div class="sm">${esc(sub)}</div></button>${t?`<input class="time" type="time" data-f="atime" data-i="${k}" value="${esc(t)}" aria-label="horário de ${esc(name)}">`:''}<button class="sw ${t?'on':''}" role="switch" aria-checked="${!!t}" data-a="aon" data-i="${k}" aria-label="aviso de ${esc(name)}"><i></i></button></div>`}
function ajustes(){
 const perm=typeof Notification!=='undefined'&&Notification.permission==='granted',on=S.push&&perm,d=new Date(),eh=S.habits.find(h=>h.id===ed);
 if(eh)return editor(eh);
 return `<h1>Meus hábitos</h1><div class="sm">Toque no nome para editar. Na hora, para mudar o aviso.</div><div style="height:12px"></div>
 ${!on?'<div class="card big"><div>Receba uma mensagem na hora de cada hábito</div><b>Avisos desligados</b><button class="go" data-a="push">Ativar avisos</button></div>'
 :S.pushOk?'':`<div class="card big"><div>Falta uma ligação</div><b>Só uma vez, em 3 passos</b></div>
 <div class="card"><b>1. Copie o código</b><button class="add" data-a="copy">Copiar código</button><div class="sm how">É uma senha do seu aviso. Não mande para ninguém.</div></div>
 <div class="card"><b>2. Cole no GitHub</b><a class="add ln" href="${GH}settings/secrets/actions/new" target="_blank" rel="noopener">Abrir a página certa</a><div class="how">Em <b>Name</b>, escreva <b>PUSH_CONFIG</b>. Em <b>Secret</b>, cole o código. Toque em <b>Add secret</b>.</div></div>
 <div class="card"><b>3. Volte aqui</b><button class="add" data-a="pok">Pronto, já colei</button></div>`}
 ${synced()?'':`<div class="card big"><div>Você mudou os horários</div><b>${polling?'Conferindo...':'Falta salvar'}</b><a class="go ln" data-a="sync" href="${esc(saveUrl())}" target="_blank" rel="noopener">Salvar horários</a><div style="margin-top:12px;font-size:13px">Na página que abrir, toque no botão verde e volte aqui.</div></div>`}
 ${S.habits.map(h=>timeRow(kindOf(S,h,d)[1],h.name,daysTxt(h.days)+' · '+EL[elOf(h)],timeOf(S,h),h.id)).join('')}
 <button class="add" data-a="newh" style="margin:0 0 12px">+ novo hábito</button>
 ${timeRow('🌙','Lembrete da noite','só o que faltou marcar',nightOf(S),'night')}
 ${on&&S.pushOk&&synced()?'<div class="card done" style="text-align:center">Horários salvos ✓</div>':''}
 ${S.habits.length?'<button class="add" data-a="peek">Ver uma mensagem de exemplo</button>':''}
 <details class="card" style="margin-top:18px"><summary>Mais opções</summary>
 ${on&&S.pushOk?`<button class="add" data-a="test">Mostrar os avisos de hoje agora</button><a class="add ln" href="${GH}actions/workflows/aviso.yml" target="_blank" rel="noopener">Testar o envio de verdade</a><button class="add" data-a="redo">Refazer a ligação</button>`:''}
 <div class="how"><b>Cópia de segurança</b></div><button class="add" data-a="bk">Copiar backup</button><textarea class="field" id="bk" rows="3" placeholder="Para restaurar, cole o backup aqui"></textarea><button class="add" data-a="rs">Restaurar</button></details>`;
}
function popup(){
 const h=S.habits.find(h=>h.id===pop),el=document.getElementById('pop')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'pop'}));
 if(!h){el.innerHTML='';return}
 const m=msgFor(S,h),done=h.done[today()],fit=h.id===S.fit.hid;
 el.innerHTML=`<div class="veil"><div class="box" role="dialog" aria-modal="true" aria-label="${esc(m.title)}"><div class="bigic">${m.icon}</div><div class="sm2">${esc(m.title)}</div><b>${esc(m.text)}</b>${m.min?`<div class="sm2">Mínimo: ${esc(m.min)}</div>`:''}${h.photo?`<img class="ph" src="${h.photo}" alt="">`:''}
 ${done?'<div class="go" style="margin-top:18px">Feito hoje ✓</div>':due(h)?`<button class="go" style="margin-top:18px" data-a="popok">${fit?'Já treinei':'Já fiz'}</button>`:''}${fit?'<button class="popx" data-a="poptr">Ver o treino</button>':''}<button class="popx" data-a="popx">Fechar</button></div></div>`;
}
const openPop=id=>{pop=id||'';popup()};
// Confere se o horário novo já foi salvo
async function check(tries=1){
 if(synced()||polling)return;
 try{for(polling=tries;polling>0;polling--){
  if(tries>1&&tab==='ajustes'&&polling===tries)render();
  const x=await fetch('https://api.github.com/repos/vaaitor/trilha/contents/horarios.json',{headers:{Accept:'application/vnd.github.raw+json'},cache:'no-store'});
  if(x.ok){const j=await x.json();if(typeof j.s==='string'){S.synced=j.s;await save(S);if(synced())break}}
  if(polling>1)await new Promise(r=>setTimeout(r,8000));
 }}catch{}
 polling=0;if(S.waiting){S.waiting=synced()?0:S.waiting;await save(S)}
 if(tab==='ajustes')render();
}
// ---- Treino ----
const EX={"ponte": {"n": "Ponte de glúteo", "q": "2 séries de 8", "s": 2, "ph": "8", "how": "Deite de costas, pés no chão. Contraia abdômen e bumbum, suba o quadril até alinhar com ombros e joelhos, segure 2 s e desça devagar. Não arqueie a lombar.", "l": [["M55,100 L100,100 L125,72 L140,104", "M55,100 L100,78 L128,72 L140,104"], ["M55,100 L90,104", "M55,100 L90,104"]], "h": [[40, 98], [40, 98]], "chair": 0}, "perd": {"n": "Perdigueiro", "q": "2 séries de 6 por lado", "s": 2, "ph": "6", "how": "De quatro, estique um braço e a perna oposta até a altura do tronco. Segure 2 s e volte, sem girar o quadril.", "l": [["M70,68 L120,68", "M70,68 L120,68"], ["M76,68 L76,104", "M76,68 L76,104"], ["M120,68 L126,104 L154,104", "M120,68 L126,104 L154,104"], ["M70,68 L68,86 L68,104", "M70,68 L50,67 L30,66"], ["M120,68 L118,104 L148,104", "M120,68 L150,68 L180,66"]], "h": [[55, 62], [55, 60]], "chair": 0}, "inseto": {"n": "Inseto morto", "q": "2 séries de 6 por lado", "s": 2, "ph": "6", "how": "De costas, desça devagar um braço e a perna oposta, soltando o ar. Se a lombar sair do chão, diminua o movimento.", "l": [["M65,100 L115,100", "M65,100 L115,100"], ["M65,100 L72,52", "M65,100 L72,52"], ["M115,100 L108,65 L140,65", "M115,100 L108,65 L140,65"], ["M65,100 L62,52", "M65,100 L18,90"], ["M115,100 L118,65 L150,65", "M115,100 L148,90 L180,96"]], "h": [[50, 97], [50, 97]], "chair": 0}, "lateral": {"n": "Prancha lateral de joelhos", "q": "2 vezes de 10 a 20 s por lado", "s": 2, "ph": "10", "how": "Cotovelo sob o ombro, joelhos dobrados. Suba o quadril até alinhar cabeça, quadril e joelhos e segure respirando.", "l": [["M70,104 L50,104 L50,76 L100,101 L135,104 L152,86", "M70,104 L50,104 L50,76 L96,87 L136,104 L160,94"]], "h": [[37, 66], [37, 66]], "chair": 0}, "agacha": {"n": "Agachamento", "q": "3 séries de 12", "s": 3, "ph": "12", "how": "Leve o quadril para trás como se fosse sentar, peito aberto. Desça até onde as costas ficam retas e suba empurrando o chão.", "l": [["M112,105 L100,105 L100,80 L100,55 L100,26", "M112,105 L100,105 L120,81 L84,80 L102,52"], ["M100,28 L114,44 L128,36", "M102,54 L120,66 L138,54"]], "h": [[100, 13], [108, 39]], "chair": 0}, "flexao": {"n": "Flexão de joelhos", "q": "3 séries de 8 a 12", "s": 3, "ph": "8", "how": "Mãos um pouco mais abertas que os ombros, corpo reto da cabeça aos joelhos. Desça o peito e empurre.", "l": [["M160,86 L145,104 L108,87 L66,68", "M160,86 L145,104 L106,98 L62,90"], ["M66,68 L66,86 L66,104", "M62,90 L84,86 L66,104"]], "h": [[51, 62], [47, 86]], "chair": 0}, "remada": {"n": "Remada com mochila", "q": "3 séries de 12 por lado", "s": 3, "ph": "12", "how": "Apoie uma mão e um joelho numa cadeira firme, costas retas. Puxe a mochila, com pouco peso, levando o cotovelo ao quadril.", "l": [["M75,50 L125,52", "M75,50 L125,52"], ["M75,50 L68,66 L65,80", "M75,50 L68,66 L65,80"], ["M125,52 L108,80 L138,80", "M125,52 L108,80 L138,80"], ["M125,52 L140,78 L140,105", "M125,52 L140,78 L140,105"], ["M80,50 L80,72 L80,90", "M80,50 L104,42 L94,62"]], "h": [[61, 45], [61, 45]], "chair": 1}, "prancha": {"n": "Prancha", "q": "3 vezes de 20 a 30 s", "s": 3, "ph": "20", "how": "Antebraços e pontas dos pés no chão, corpo reto. Pare se o quadril cair ou a lombar doer.", "l": [["M42,104 L62,104 L62,80 L110,90 L160,104", "M42,104 L62,104 L62,80 L110,88 L160,104"]], "h": [[47, 74], [47, 74]], "chair": 0}};
const PLAN={A:{n:'Treino A, leve',ex:['ponte','perd','inseto','lateral']},B:{n:'Treino B, força',ex:['agacha','flexao','remada','prancha']},C:{n:'Caminhada de 30 min',ex:[]},L:{n:'Caminhada leve, se quiser',ex:[]},D:{n:'Descanso',ex:[]}};
const WEEK=['D','A','C','B','C','A','L'],SHORT={A:'A',B:'B',C:'cam.',L:'livre',D:'folga'};
const DIET=[['Café da manhã','Ovo com pão e fruta, ou iogurte com fruta e aveia.'],['Lanche da manhã, se der fome','Uma fruta ou um iogurte.'],['Almoço','Meio prato de salada e legumes, 1/4 de arroz e feijão, 1/4 de proteína. Não pular.'],['Lanche da tarde','Fruta com um punhado de amendoim, iogurte, ou pão com queijo ou frango.'],['Jantar','Igual ao almoço, ou omelete com salada.'],['Fome à noite','Iogurte, leite ou fruta.']];
let openEx='';
function migrate(){
 S.trail??=iso(monday(new Date()));
 if(S.fit)return;
 let h=S.habits.find(x=>/^trein/i.test(x.name));
 if(!h){h=habit('Treino','5 minutos',[1,2,3,4,5]);S.habits.push(h)}
 S.fit={hid:h.id,since:today(),log:{},body:[]};
}
const fitHabit=()=>S.habits.find(h=>h.id===S.fit.hid);
const dayLog=()=>S.fit.log[today()]||(S.fit.log[today()]={ok:{},sets:{}});
// Dias marcados "sem dor" desde a última dor. O B pede 7 desses e 2 semanas de treino leve.
function noPain(){let n=0;for(const k of Object.keys(S.fit.log).sort().reverse()){const p=S.fit.log[k].pain;if(p>0)break;if(p===0)n++}return n}
const bFrom=()=>addDays(new Date(S.fit.since+'T12:00'),14);
const bFree=()=>noPain()>=7&&today()>=iso(bFrom());
const kind=d=>{const k=WEEK[d.getDay()];return k==='B'&&!bFree()?'A':k};
const still=matchMedia('(prefers-reduced-motion: reduce)');
function fig(k){
 const e=EX[k],an=(t,a,b)=>still.matches?'':`<animate attributeName="${t}" values="${a};${a};${b};${b};${a}" keyTimes="0;.15;.45;.7;1" dur="3.5s" repeatCount="indefinite"/>`,[a,b]=e.h;
 return `<svg class="fig" viewBox="0 0 200 115" role="img" aria-label="Movimento: ${e.n}"><path class="gr" d="M8 108H192"/>${e.chair?'<path class="gr" d="M55 80H125M60 80V105M120 80V105"/>':''}${e.l.map(([x,y])=>`<path d="${x}">${an('d',x,y)}</path>`).join('')}<circle cx="${a[0]}" cy="${a[1]}" r="9">${an('cx',a[0],b[0])}${an('cy',a[1],b[1])}</circle>${k==='remada'?`<rect class="bag" x="70" y="88" width="20" height="16" rx="5">${an('x',70,84)}${an('y',88,60)}</rect>`:''}</svg>`;
}
function chart(){
 const b=S.fit.body.filter(x=>x.kg).slice(-12);if(b.length<2)return '';
 const v=b.map(x=>+x.kg),lo=Math.min(...v)-.5,hi=Math.max(...v)+.5,pt=v.map((y,i)=>[10+i*280/(v.length-1),60-(y-lo)/(hi-lo)*50]);
 return `<svg class="fig line2" viewBox="0 0 300 70" role="img" aria-label="Peso de ${v[0]} a ${v[v.length-1]} kg"><path d="M${pt.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')}"/></svg>`;
}
function treino(){
 const d=new Date(),h=fitHabit(),l=S.fit.log[today()]||{ok:{},sets:{}},hurt=l.pain>0,wanted=WEEK[d.getDay()];
 let k=kind(d);if(k==='B'&&l.pain!==0)k='A';
 const P=PLAN[k],done=h?.done[today()],rest=h?.rest?.[today()],n=P.ex.filter(x=>l.ok[x]).length,last=[...S.fit.body].reverse(),kg=last.find(x=>x.kg),cm=last.find(x=>x.cm);
 const mon=addDays(d,-((d.getDay()+6)%7)),np=Math.min(7,noPain());
 return `<h1>Treino</h1><div class="sm">${d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</div>
 <div class="card big" style="margin-top:12px"><div>Treino de hoje</div><b>${rest?'Descanso pela lombar':P.n}</b>
 ${k==='D'||rest?'':`<button class="go" data-a="fdone">${done?'Concluído ✓':'Concluir'}</button>`}${P.ex.length&&!rest?`<div style="margin-top:12px;font-size:13px">${n} de ${P.ex.length} exercícios</div>`:''}</div>
 <div class="card"><b>Como está a lombar hoje?</b><div class="pain">${['Sem dor','Um pouco','Doendo'].map((t,i)=>`<button class="${l.pain===i?'on p'+i:''}" aria-pressed="${l.pain===i}" data-a="pain" data-n="${i}">${t}</button>`).join('')}</div></div>
 ${hurt?`<div class="card alert"><b>${l.pain===2?'Hoje, não force.':'Vá com calma.'}</b> ${k==='C'||k==='L'?'Caminhe só se não piorar, e encurte se precisar.':k==='D'?'Aproveite a folga.':'Só movimentos leves. Pare o exercício que aumentar a dor.'} Se a dor descer pela perna, der formigamento ou fraqueza, ou não melhorar em alguns dias, procure um médico. Perda de controle da urina ou do intestino, ou dormência na virilha: pronto-socorro na hora.${h&&k!=='D'?`<button class="add dk" data-a="rest">${rest?'Voltar atrás, vou treinar':'Descansar hoje (não conta como falta)'}</button>`:''}</div>`:''}
 ${wanted==='B'&&k==='A'?`<div class="card sm">Hoje seria o treino B. ${bFree()?(hurt?'Com dor, fica o A.':'Marque "Sem dor" para liberar.'):'Ele ainda não liberou, então fica o A.'}</div>`:''}
 ${rest?'':P.ex.map(x=>{const e=EX[x],o=openEx===x,ok=l.ok[x];return `<div class="card"><div class="row"><button class="ck ${ok?'on':''}" data-a="fex" data-n="${x}" aria-label="marcar ${e.n}">${ok?'✓':''}</button><button class="grow lt" data-a="fopen" data-n="${x}" aria-expanded="${o}"><b>${e.n}</b><div class="sm">${e.q}</div></button><button class="x" data-a="fopen" data-n="${x}" aria-label="ver como fazer ${e.n}">${o?'▴':'▾'}</button></div>
 ${o?`${fig(x)}<div class="sm how">${e.how}</div><div class="sets">${Array.from({length:e.s},(_,i)=>`<label class="sm">Série ${i+1}<input class="field" inputmode="numeric" maxlength="4" data-f="fset" data-s="${x}" data-i="${i}" placeholder="${e.ph}" value="${esc(l.sets[x]?.[i])}"></label>`).join('')}</div>`:''}</div>`}).join('')}
 <h2>Sua semana</h2><div class="card"><div class="week">${[0,1,2,3,4,5,6].map(i=>{const x=addDays(mon,i),s=h?status(h,x):'';return `<div class="${s==='x'?'r':s||'f'} ${iso(x)===today()?'now':''}"><span>${'STQQSSD'[i]}<br><small>${SHORT[kind(x)]}</small></span></div>`}).join('')}</div></div>
 <h2>Treino B</h2><div class="card">${bFree()?'Liberado. Aparece às quartas, nos dias sem dor.':`<b>${np} de 7</b> dias marcados sem dor<div class="bar"><i style="width:${np/7*100}%"></i></div><div class="sm">Libera com 7 dias sem dor e a partir de ${bFrom().toLocaleDateString('pt-BR',{day:'numeric',month:'long'})}.</div>`}</div>
 <h2>Medidas</h2><div class="card"><div class="row"><div class="grow">Peso<br><b>${kg?String(kg.kg).replace('.',',')+' kg':'sem registro'}</b></div><div class="grow">Cintura<br><b>${cm?String(cm.cm).replace('.',',')+' cm':'sem registro'}</b></div></div>${chart()}
 <div class="sets"><input class="field" id="kg" inputmode="decimal" placeholder="Peso (kg)" aria-label="peso em kg"><input class="field" id="cm" inputmode="decimal" placeholder="Cintura (cm)" aria-label="cintura em cm"></div><button class="add" data-a="body">Salvar medidas de hoje</button><div class="sm" style="margin-top:8px">Uma vez por semana já basta.</div></div>
 <h2>Alimentação</h2>${DIET.map(([t,x])=>`<details class="card"><summary>${t}</summary><div class="how">${x}</div></details>`).join('')}`;
}
function render(){
 const t=tab==='trilha',b=document.body;b.classList.toggle('na-trilha',t);
 if(!t)$.innerHTML={treino,mes,fluxo,ajustes}[tab]();else if(!document.getElementById('card'))$.innerHTML=trilha();
 if(t){start3d();trailUI()}feed();window.Trilha3D?.pausa?.(!t);
 document.getElementById('nav').innerHTML=[['trilha','Trilha'],['mes','Mês'],['treino','Treino'],['ajustes','Ajustes']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-a="tab" data-n="${k}">${n}</button>`).join('');
}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function push(){
 if(await Notification.requestPermission()!=='granted')return alert('As notificações não foram permitidas.');
 const reg=await navigator.serviceWorker.ready;
 const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 const pub=await crypto.subtle.exportKey('raw',k.publicKey),prv=(await crypto.subtle.exportKey('jwk',k.privateKey)).d;
 await (await reg.pushManager.getSubscription())?.unsubscribe();
 const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub});
 S.push=JSON.stringify({sub,publicKey:b64(pub),privateKey:prv});S.pushOk=false;
}
function shrink(file){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);res(c.toDataURL('image/jpeg',.75))};i.onerror=rej;i.src=URL.createObjectURL(file)})}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-a]');if(!el)return;
 const {a,s,i,n,d}=el.dataset,st=S.steps.find(x=>x.id===s),h=S.habits.find(x=>x.id===ed);
 if(a==='tab'){tab=n;ed='';look=-1;listOpen=ready===3;window.Trilha3D?.lista?.(false);window.Trilha3D?.hoje?.();window.scrollTo(0,0)}
 else if(a==='sub'){const x=st.subs.find(x=>x.id===i);x.ok=!x.ok}
 else if(a==='hab'){const x=S.habits.find(x=>x.id===i);if(x.done[today()])delete x.done[today()];else{x.done[today()]=1;look=-1;window.Trilha3D?.hoje?.();if(ready===2)setTimeout(()=>setList(false),250)}}
 else if(a==='lista')return setList(!listOpen);
 else if(a==='alto')return Trilha3D.alto(!farV);
 else if(a==='volta'){look=-1;Trilha3D.hoje();return trailUI()}
 else if(a==='mes3')return showMonth();
 else if(a==='edit'){ed=i;window.scrollTo(0,0)}
 else if(a==='edx'){ed='';window.scrollTo(0,0)}
 else if(a==='el')h.el=+n;
 else if(a==='fdone'||a==='rest'){let x=fitHabit();if(!x){x=habit('Treino','5 minutos',[1,2,3,4,5]);S.fit.hid=x.id;S.habits.push(x)}
  const t=today();x.rest=x.rest||{};if(a==='fdone')x.done[t]?delete x.done[t]:x.done[t]=1;else if(x.rest[t])delete x.rest[t];else{x.rest[t]=1;delete x.done[t]}}
 else if(a==='pain'){const l=dayLog();l.pain=l.pain===+n?undefined:+n;const x=fitHabit();if(!l.pain&&x?.rest)delete x.rest[today()]}
 else if(a==='fex'){const l=dayLog();l.ok[n]?delete l.ok[n]:l.ok[n]=1}
 else if(a==='fopen')openEx=openEx===n?'':n;
 else if(a==='body'){const num=(q,lo,hi)=>{const v=document.getElementById(q).value.trim();if(!v)return null;const x=Math.round(parseFloat(v.replace(',','.'))*10)/10;return x>=lo&&x<=hi?x:NaN},kg=num('kg',30,300),cm=num('cm',40,200);
  if(kg===null&&cm===null)return alert('Escreva o peso ou a cintura.');if(Number.isNaN(kg)||Number.isNaN(cm))return alert('Confira o número. Exemplo: 76,5');
  let b=S.fit.body.find(x=>x.d===today());if(!b)S.fit.body.push(b={d:today()});if(kg)b.kg=kg;if(cm)b.cm=cm}
 else if(a==='min')min5=true;
 else if(a==='sel')sel=+n;
 else if(a==='mon')month=new Date(month.getFullYear(),month.getMonth()+ +n,1);
 else if(a==='day'){const h=S.habits[sel];if(d>today())return;if(h.done[d])delete h.done[d];else{h.done[d]=1}if(d<h.since)h.since=d}
 else if(a==='wd'){const k=+n;h.days=h.days.includes(k)?h.days.filter(x=>x!==k):[...h.days,k]}
 else if(a==='newh'){S.habits.push(habit('Novo hábito','',[0,1,2,3,4,5,6]));ed=S.habits[S.habits.length-1].id;tab='ajustes';window.scrollTo(0,0)}
 else if(a==='delh'){if(!confirm('Apagar o hábito e o histórico dele?'))return;S.habits=S.habits.filter(x=>x!==h);ed='';sel=0}
 else if(a==='news')S.steps.push(step('Nova etapa',['Nova subtarefa']));
 else if(a==='newx')st.subs.push({id:id(),t:'Nova subtarefa',ok:false});
 else if(a==='delx')st.subs=st.subs.filter(x=>x.id!==i);
 else if(a==='dels'){if(!confirm('Apagar a etapa?'))return;S.steps=S.steps.filter(x=>x!==st)}
 else if(a==='push'){try{await push()}catch(err){alert('Não deu para ativar: '+err.message)}}
 else if(a==='copy'){await navigator.clipboard.writeText(S.push||'');el.textContent='Copiado ✓';return}
 else if(a==='pok')S.pushOk=true;
 else if(a==='aon'){if(i==='night')S.night=nightOf(S)?'':'21:00';else{const x=S.habits.find(x=>x.id===i);x.time=timeOf(S,x)?'':'20:00'}}
 else if(a==='sync'){S.waiting=1;save(S);return}
 else if(a==='peek'){peekN=(peekN+1)%S.habits.length;return openPop(S.habits[peekN].id)}
 else if(a==='popx'){if(!pop){document.getElementById('pop').innerHTML='';return}return openPop('')}
 else if(a==='poptr'){openPop('');tab='treino';window.scrollTo(0,0)}
 else if(a==='popok'){S.habits.find(x=>x.id===pop).done[today()]=1;popup()}
 else if(a==='redo'){if(!confirm('Isso cria um código novo, e você terá que colar de novo no GitHub. Continuar?'))return;try{await push()}catch(err){alert('Não deu para ativar: '+err.message)}}
 else if(a==='test'){const r=await navigator.serviceWorker.ready;notify(r,S).catch(()=>alert('Ative os avisos primeiro.'));return}
 else if(a==='bk'){await navigator.clipboard.writeText(JSON.stringify({...S,push:'',pushOk:false}));alert('Backup copiado.');return}
 else if(a==='rs'){try{const v=JSON.parse(document.getElementById('bk').value);if(!Array.isArray(v.habits)||!Array.isArray(v.steps))throw 0;if(!confirm('Substituir os dados atuais?'))return;v.habits.forEach(x=>{if(!String(x.photo).startsWith('data:image/jpeg;base64,')||/["<>]/.test(x.photo))x.photo='';if(x.time&&!/^\d\d:\d\d$/.test(x.time))delete x.time});if(v.trail&&!/^\d{4}-\d\d-\d\d$/.test(v.trail))delete v.trail;v.habits.forEach(x=>{if(![0,1,2,3,4].includes(x.el))delete x.el});if(v.night&&!/^\d\d:\d\d$/.test(v.night))delete v.night;if(v.fit){const f=v.fit,o=x=>x&&typeof x==='object';if(!o(f.log)||!Array.isArray(f.body)||!/^\d{4}-\d\d-\d\d$/.test(f.since))throw 0;Object.values(f.log).forEach(l=>{l.ok=l.ok||{};l.sets=l.sets||{}});f.body=f.body.map(x=>({d:String(x.d),kg:+x.kg||undefined,cm:+x.cm||undefined}))}S={...v,push:S.push,pushOk:S.pushOk,synced:S.synced,waiting:0};migrate()}catch{return alert('Backup inválido.')}}
 await save(S);render();
});
document.addEventListener('input',e=>{
 const {f,s,i}=e.target.dataset,v=e.target.value;if(!f||f==='photo'||f==='atime')return;
 if(f==='fset'){const l=dayLog();(l.sets[s]=l.sets[s]||[])[+i]=v;save(S);return}
 const st=S.steps.find(x=>x.id===s),h=S.habits.find(x=>x.id===ed);
 if(f==='step')st.name=v;else if(f==='sub')st.subs.find(x=>x.id===i).t=v;else if(f[0]==='h')h[f.slice(1)]=v;else S[f]=v;
 save(S);
});
document.addEventListener('change',async e=>{
 if(e.target.dataset.f==='atime'){const v=e.target.value,k=e.target.dataset.i;if(/^\d\d:\d\d$/.test(v)){if(k==='night')S.night=v;else S.habits.find(x=>x.id===k).time=v;await save(S)}render()}
 else if(e.target.dataset.f==='photo'&&e.target.files[0]){S.habits.find(x=>x.id===ed).photo=await shrink(e.target.files[0]);await save(S);render()}
 else if(e.target.dataset.f==='hname')render();
});
load().then(v=>{S=v||fresh();migrate();save(S);render();const q=location.hash.match(/^#aviso=(.+)$/);if(q){history.replaceState(null,'','./');openPop(decodeURIComponent(q[1]))}else milestone();check(S.waiting?12:1)});
async function refresh(){S=(await load())||S;render();if(pop)popup();else milestone()}
navigator.serviceWorker?.addEventListener('message',async e=>{await refresh();if(e.data.aviso)openPop(e.data.aviso)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)refresh().then(()=>check(S.waiting?12:1))});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
