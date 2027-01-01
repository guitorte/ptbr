// node en/desgaste-pt.js — how worn each rhyme is in the PORTUGUESE lyrics corpus: in how many songs a pair,
// a line-final word and an ending appear (same stanza, up to 3 lines apart). Basis for an "in X of 478 songs" label.
'use strict';
const fs=require('fs'),R=require('path').join(__dirname,'..')+'/',S=require(R+'som/engine.js');
const L=JSON.parse(fs.readFileSync(R+'upload/letras_final.json','utf8'));
const rima=w=>{const s=S.silabificar(w),t=S.identificarTonica(s,w);let p=s.slice(t).join('').replace(/([qg])u(?=[aeiouáâãéêíóôõ])/g,'$1');const k=p.search(/[aeiouáàâãéêíóôõúü]/);return k<0?p:p.slice(k)};
const pal=new Map(),fim=new Map(),rim=new Map();let n=0,est=0;
L.forEach((m,id)=>{if(!m.letra)return;n++;for(const e of m.letra.split(/\n\s*\n/)){est++;const f=e.split('\n').map(l=>(l.toLowerCase().match(/[a-záàâãéêíóôõúüç]+/g)||[]).pop()).filter(Boolean);
 for(const w of f){(fim.get(w)||fim.set(w,new Set).get(w)).add(id);const r=rima(w);(rim.get(r)||rim.set(r,new Set).get(r)).add(id)}
 for(let i=0;i<f.length;i++)for(let j=i+1;j<Math.min(f.length,i+4);j++){if(f[i]===f[j]||rima(f[i])!==rima(f[j]))continue;const k=[f[i],f[j]].sort().join(' / ');(pal.get(k)||pal.set(k,new Set).get(k)).add(id)}}});
console.log('musicas',n,'estrofes',est,'pares distintos',pal.size);
const top=(m,k,f=()=>1)=>[...m].filter(([w])=>f(w)).sort((a,b)=>b[1].size-a[1].size).slice(0,k).map(([w,s])=>w+' '+s.size).join(', ');
console.log('PARES',top(pal,45));console.log('PARES ÃO',top(pal,30,k=>k.split(' / ').every(w=>w.endsWith('ão'))));
console.log('com coração',top(pal,25,k=>k.split(' / ').includes('coração')),'| n pares',[...pal.keys()].filter(k=>k.split(' / ').includes('coração')).length);
console.log('coração/razão',pal.get('coração / razão')?.size);console.log('FINAIS',top(fim,25));console.log('RIMAS',top(rim,20));
console.log('so 1 musica',[...pal.values()].filter(s=>s.size===1).length);
let B=fs.readFileSync(R+'dic/k-palavras.txt','utf8').split(/\r?\n/).filter(w=>/^[a-záàâãéêíóôõúüç]{2,}$/.test(w));B=[...new Set([...B,...fs.readFileSync(R+'dic/acrescimos.txt','utf8').split(/\r?\n/).filter(w=>w&&w[0]!='#')])];
const c={};for(const w of B){const r=rima(w);c[r]=(c[r]||0)+1}console.log('base',B.length,'ão',c['ão'],Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,8).join(' '));
