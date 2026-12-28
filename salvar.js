// Lê os horários do pedido aberto pelo app e grava em horarios.json
const lines=(process.env.BODY||'').split(/\r?\n/).map(l=>l.trim()).filter(l=>/^([01]\d|2[0-3]):[0-5]\d [0-6]{1,7}$/.test(l)).slice(0,60);
if(!lines.length&&(process.env.BODY||'').trim()!=='nenhum'){console.error('Nenhum horário válido.');process.exit(1)}
require('fs').writeFileSync('horarios.json',JSON.stringify({s:lines.join('\n'),at:Date.now()})+'\n');
