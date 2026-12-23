const webpush=require('web-push');
if(!process.env.PUSH_CONFIG){console.log('PUSH_CONFIG ainda não foi criado.');process.exit(0)}
const c=JSON.parse(process.env.PUSH_CONFIG);
webpush.setVapidDetails('https://github.com/'+process.env.GITHUB_REPOSITORY,c.publicKey,c.privateKey);
webpush.sendNotification(c.sub,null,{TTL:14400}).then(()=>console.log('Aviso enviado.')).catch(e=>{console.error('Falhou:',e.statusCode);process.exit(1)});
