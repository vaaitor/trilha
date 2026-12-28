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
// ---- Avisos: horários ----
const timeOf=(S,h)=>h.time??(h.id===S.fit?.hid?'08:00':'20:00');
const nightOf=S=>S.night??'21:00';
// Uma linha por horário, com os dias da semana: "08:00 12345". Sem nomes, porque o repositório é público.
function sched(S){
 const m={},add=(t,ds)=>{if(t&&ds.length)(m[t]??=new Set(),ds.forEach(d=>m[t].add(d)))};
 S.habits.forEach(h=>add(timeOf(S,h),h.days));add(nightOf(S),[...new Set(S.habits.flatMap(h=>h.days))]);
 return Object.keys(m).sort().map(t=>t+' '+[...m[t]].sort().join('')).join('\n');
}
// ---- Avisos: mensagens ----
const KINDS=[
 ['treino','🏋️',/trein|academ|muscul|exerc|malh/,['Seu eu de daqui a 3 meses começa nesse treino.','Não precisa estar animado. Só precisa começar o primeiro exercício.','Coloca uma música e faz a primeira série. O resto vem.','Força se constrói em dia comum, igual a hoje.','São poucos minutos. Passa mais rápido que rolar o feed.','Capricha no movimento, sem pressa. Bem feito vale mais que muito.','Cada treino marcado é uma prova de que você é alguém que treina.','Tapete no chão, celular de lado. Vamos?','Você nunca vai se arrepender de ter feito o de hoje.','Constância ganha de intensidade. Hoje é só mais um tijolo.']],
 ['caminhada','🚶',/caminh|corr(er|ida)|andar|pedal/,['Tênis no pé e porta afora. O mais difícil é sair.','Um podcast, uma volta no bairro e pronto.','Caminhar também conta, e a cabeça agradece.','Passou o dia sentado? Seu corpo está pedindo essa volta.','Vai até a esquina. Se quiser voltar, volta. Quase nunca você volta.','30 minutos de rua e o dia muda de cara.']],
 ['ler','📖',/\bler\b|leitura|livro/,['Duas páginas. Se quiser parar depois, pode.','O livro está onde você parou, esperando.','Troca 10 minutos de tela por 10 de página.','Quem lê um pouco todo dia termina vários livros no ano.','Uma ideia boa pode estar na próxima página.','Deixa o celular longe e abre o livro. Só isso.','Ler hoje é dar repertório para o que você cria amanhã.','Bora descobrir o que acontece na próxima página?','Uma página já mantém o hábito vivo.']],
 ['estudar','🎯',/estud|curso|ingl[eê]s|aula|aprend/,['Escolhe um tópico só e começa por ele.','15 minutos com foco valem mais que 2 horas distraído.','O que hoje parece difícil, mês que vem é normal.','Abre o material. Começar é metade do caminho.','Aprende uma coisa pequena hoje e usa amanhã.','Um pouco por dia vira algo que ninguém tira de você.']],
 ['agua','💧',/[aá]gua|hidrat/,['Um copo agora. Leva 20 segundos.','Enche a garrafa e deixa do seu lado.','Pausa rápida: levanta, bebe água e volta.','Seu corpo estava esperando esse gole.']],
 ['dormir','🌙',/dorm|sono|deitar/,['Amanhã começa agora. Vai desligando as telas.','O que falta fazer cabe em amanhã. Descansa.','Deixa o celular longe da cama hoje.','Dormir bem é o treino que ninguém vê.']],
 ['dinheiro','💰',/dinheiro|gasto|finan|econom|poupar|guardar/,['Dois minutos para anotar e a cabeça fica leve.','Quem sabe para onde vai o dinheiro decide melhor.','Anota só o de hoje. Sem julgamento.','Pequeno controle hoje, mais escolha lá na frente.']],
 ['mente','🧘',/medit|respir|orar|ora[cç]|rezar|gratid/,['Para um minuto e respira fundo.','Um momento só seu, sem tela.','Não precisa esvaziar a cabeça. Só parar um pouco.','Respira. O resto espera cinco minutos.']],
 ['comer','🥗',/comer|almo[cç]|aliment|dieta|salada/,['Monta um prato colorido e come com calma.','Uma refeição de cada vez. Capricha nessa.','Não pula, não. Seu corpo precisa de combustível.','Coloca uma proteína no prato e segue o dia.']],
 ['outro','✨',/./,['Um passo pequeno hoje vale mais que um plano perfeito.','Começa pela parte mais fácil.','Faz só o mínimo. Depois você decide se continua.','Você prometeu isso para você. Bora?','Cinco minutos e já conta.','Feito é melhor que perfeito.','Mais um dia marcado, mais perto de virar automático.','O melhor horário é agora, enquanto você lembrou.']]];
const BACK=['Ontem passou. Hoje é o dia que importa.','Falhar uma vez é normal. O segredo é voltar hoje.','Volta pequeno: faz só o mínimo e já está de volta.','Um dia vermelho não apaga os verdes. Bora voltar?','Recomeçar também é treino. Faz o mínimo hoje.'];
const PAIN=['Hoje é leve. Cuidar da lombar também é treinar.','Vai com calma. Se um movimento piorar a dor, pare.','Sem pressa: recuperar agora é o que deixa você ir mais longe.'];
const PRAISE=['Já está feito. Boa!','Marcado antes do aviso. Isso é constância.','Tudo em dia. Aproveita o resto do dia.'];
const dayN=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const pick=(l,d)=>l[dayN(d)%l.length];
function kindOf(S,h,d){const fit=h.id===S.fit?.hid;if(fit)return KINDS[[2,4,6].includes(d.getDay())?1:0];const n=h.name.toLowerCase();return KINDS.find(k=>k[2].test(n))||KINDS[KINDS.length-1]}
function msgFor(S,h,d=new Date()){
 const k=kindOf(S,h,d),L=S.fit?.log||{},hurt=h.id===S.fit?.hid&&(L[iso(d)]?.pain??L[iso(addDays(d,-1))]?.pain)>0;
 const text=hurt?pick(PAIN,d):failedLast(h)?pick(BACK,d):h.why&&dayN(d)%4===0?'Você escreveu por que quer isso: '+h.why:pick(k[3],d);
 return{icon:k[1],title:h.name,text,min:h.min||''};
}
const ACT=[{action:'feito',title:'Já fiz ✓'},{action:'ver',title:'Abrir'}];
const one=(S,h,d)=>{const m=msgFor(S,h,d);return{title:m.icon+' '+m.title,body:m.text+(m.min?'\nMínimo: '+m.min:''),image:h.photo||undefined,tag:h.id,data:{h:h.id},actions:ACT}};
// slot: horário que o servidor mandou. Sem slot (teste), mostra todos os hábitos de hoje.
function messages(S,slot,d=new Date()){
 if(!S)return[{title:'Trilha',body:'Hora de ver o seu dia.',tag:'dia'}];
 const all=S.habits.filter(h=>due(h,d)),open=all.filter(h=>!h.done[iso(d)]),mine=slot?all.filter(h=>timeOf(S,h)===slot):all,todo=mine.filter(h=>open.includes(h));
 const out=todo.map(h=>one(S,h,d)),left=open.filter(h=>!todo.includes(h));
 if(slot&&slot===nightOf(S)&&left.length)out.push({title:'🌙 Ainda dá tempo',body:'Falta marcar: '+left.map(h=>h.name).join(', ')+'. Só o mínimo já conta.',tag:'dia'});
 if(!out.length)out.push(mine.length||(all.length&&!open.length)?{title:'✅ '+(mine.length===1?mine[0].name:'Seu dia'),body:pick(PRAISE,d),tag:'dia'}:all.length?{title:'Trilha',body:'Falta marcar hoje: '+open.map(h=>h.name).join(', ')+'.',tag:'dia'}:{title:'😌 Hoje é folga',body:'Descansar também faz parte.',tag:'dia'});
 return out;
}
const notify=(reg,S,slot)=>Promise.all(messages(S,slot).map(({title,...o})=>reg.showNotification(title,{...o,icon:'icone-192.png'})));
