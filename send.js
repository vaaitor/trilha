// Manda o aviso na hora escolhida. Horário de Brasília (UTC-3).
const fs=require('fs'),TZ=3*36e5,MIN=6e4;
// Horários entre lo (fora) e hi (dentro), em ordem
function slots(s,lo,hi){
 const out=[];
 for(let d=Math.floor((lo-TZ)/864e5)-1;d<=Math.floor((hi-TZ)/864e5)+1;d++)for(const l of s.split('\n')){
  const m=l.match(/^(\d\d):(\d\d) ([0-6]+)$/);if(!m)continue;
  const at=d*864e5+TZ+(+m[1]*60+ +m[2])*MIN;
  if(at>lo&&at<=hi&&m[3].includes(new Date(d*864e5).getUTCDay()))out.push({at,t:m[1]+':'+m[2]});
 }
 return out.sort((a,b)=>a.at-b.at);
}
async function plan(){
 try{const r=await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/contents/horarios.json`,{headers:{Accept:'application/vnd.github.raw+json',Authorization:'Bearer '+process.env.GITHUB_TOKEN}});if(r.ok)return await r.json()}catch{}
 return JSON.parse(fs.readFileSync('horarios.json'));
}
async function main(){
 if(!process.env.PUSH_CONFIG){console.log('PUSH_CONFIG ainda não foi criado.');return}
 const webpush=require('web-push'),c=JSON.parse(process.env.PUSH_CONFIG);
 webpush.setVapidDetails('https://github.com/'+process.env.GITHUB_REPOSITORY,c.publicKey,c.privateKey);
 const send=t=>webpush.sendNotification(c.sub,JSON.stringify(t?{t}:{}),{TTL:7200,urgency:'high'}).then(()=>console.log('Aviso enviado.',t||'teste'));
 if(process.env.TESTE==='true')return send();
 const start=Date.now();let low=start;
 try{low=Math.max(+fs.readFileSync('.estado','utf8')||start,start-90*MIN)}catch{}
 const mark=()=>fs.writeFileSync('.estado',String(low));
 try{for(;;){
  const p=await plan(),now=Date.now();low=Math.max(low,Math.min(p.at||0,now));
  const next=slots(p.s,low,start+45*MIN)[0];
  if(!next){low=Math.max(low,now);break}
  if(next.at<=now){low=next.at;mark();await send(next.t)}
  else await new Promise(r=>setTimeout(r,Math.min(MIN,next.at-now)));
 }}finally{mark()}
}
module.exports={slots};
if(require.main===module)main().catch(e=>{console.error('Falhou:',e.statusCode||e.message);process.exit(1)});
