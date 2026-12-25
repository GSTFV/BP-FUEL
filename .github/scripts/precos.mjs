// Roda o atualizar-precos.js do app dentro do GitHub Actions e grava os dois JSON se houver semana nova.
import fs from 'node:fs';
const ORIGEM='https://www.gov.br',APP='https://gstfv.github.io/BP-FUEL/';
const real=globalThis.fetch;
const UA={'User-Agent':'Mozilla/5.0 (compatible; BP-FUEL; +https://github.com/GSTFV/BP-FUEL)','Accept-Language':'pt-BR,pt;q=0.9'};
globalThis.fetch=async u=>{
 u=String(u);
 if(u.startsWith(APP))return new Response(fs.readFileSync(u.slice(APP.length)));
 u=new URL(u,ORIGEM).href;let ult;
 for(let i=0;i<4;i++){
  try{const r=await real(u,{headers:UA,signal:AbortSignal.timeout(60000)});console.log(r.status,u);if(r.ok||r.status===404)return r;ult=new Error('HTTP '+r.status+' em '+u)}
  catch(e){ult=e;console.log('falhou',u,e.cause?.code||e.message)}
  await new Promise(s=>setTimeout(s,5000*(i+1)));
 }
 throw ult;
};
globalThis.DOMParser=class{parseFromString(h){const l=[...h.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/gi)].map(m=>m[1].replace(/&amp;/g,'&'));return{querySelectorAll:()=>l.map(x=>({getAttribute:()=>x}))}}};
const ler=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const f=new Function('return ('+fs.readFileSync('atualizar-precos.js','utf8')+')')();
const{anp,pp,info}=await f();console.log(JSON.stringify(info));
const saida=t=>process.env.GITHUB_OUTPUT&&fs.appendFileSync(process.env.GITHUB_OUTPUT,t+'\n');
const velhaA=ler('precos-anp.json').semana,velhaP=ler('precos-postos.json').semana;
// trava: nunca publica dado incompleto ou absurdo
const faixa={g:[4,10],e:[2.5,9],d:[4,11]},erros=[];
if(info.estados!==27)erros.push('estados: '+info.estados);
if(info.municipios<300)erros.push('municípios: '+info.municipios);
if(!pp)erros.push('sem planilha por posto');else if(info.ligados<500)erros.push('postos ligados: '+info.ligados);
for(const[uf,p]of Object.entries(anp.estados))for(const k in p)if(!(p[k]>=faixa[k][0]&&p[k]<=faixa[k][1]))erros.push(uf+' '+k+' '+p[k]);
if(erros.length){console.error('NÃO PUBLICADO:',erros.join('; '));process.exit(1)}
if(anp.semana[1]<=velhaA[1]&&anp.semana[1]<=velhaP[1]){console.log('Sem semana nova. No ar:',velhaA.join(' a '));saida('nova=nao');process.exit(0)}
fs.writeFileSync('precos-anp.json',JSON.stringify(anp));fs.writeFileSync('precos-postos.json',JSON.stringify(pp));
const d=x=>x.slice(8)+'/'+x.slice(5,7);
saida('nova=sim');saida('msg=Preços ANP semana '+d(anp.semana[0])+' a '+d(anp.semana[1]));
console.log('PB',JSON.stringify(anp.estados.PB));
