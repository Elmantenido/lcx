{
const ic={home:'<svg viewBox="0 0 24 24" class="ln"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6a2 2 0 0 1 .7 1.5v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
grid:'<svg viewBox="0 0 24 24" class="ln"><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></svg>',
users:'<svg viewBox="0 0 24 24" class="ln"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/></svg>',
wa:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.4.4 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.7 11.7 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>',
dl:'<svg viewBox="0 0 24 24"><path d="M12 3a1 1 0 0 1 1 1v9.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-5 5a1 1 0 0 1-1.4 0l-5-5a1 1 0 1 1 1.4-1.4l3.3 3.3V4a1 1 0 0 1 1-1zM5 19h14a1 1 0 1 1 0 2H5a1 1 0 1 1 0-2z"/></svg>',
tg:'<svg viewBox="0 0 24 24"><path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.7-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.8 8.8-7.9c.4-.3-.1-.5-.6-.2L6.6 13.3 1.9 11.8c-1-.3-1-1 .2-1.5L20.5 3.2c.9-.3 1.6.2 1.4 1.1z"/></svg>'};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
/* Enlaces propios de categoría y marca (autor): #categoria/<nombre> y #autor/<nombre>. */
const slug=x=>norm(x).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
function ir(cat,aut){$('q').value='';st={q:'',cat:cat||'',aut:aut||''};const h=cat?'categoria/'+slug(cat):aut?'autor/'+slug(aut):'';if(location.hash.slice(1)===h)route();else location.hash=h;scrollTo(0,0)}
function filtroDe(s){const m=/^(categoria|autor)\/(.+)$/.exec(s);if(!m)return null;const k=m[1]==='categoria',L=k?CATS:AUTS,x=L.find(y=>slug(y.nombre)===slug(m[2]));return x?{cat:k?x.nombre:'',aut:k?'':x.nombre}:{cat:'',aut:''}}
function compartirFiltro(){const u=location.origin+'/'+(st.aut?'autor/'+slug(st.aut):'categoria/'+slug(st.cat))+'/',t=st.aut?'Libros de '+st.aut:'Categoría: '+st.cat;if(navigator.share)navigator.share({title:t,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>{const b=$('shf');if(b){b.textContent='Enlace copiado';setTimeout(()=>{if($('shf'))$('shf').textContent='Compartir enlace'},2000)}}).catch(()=>prompt('Copia el enlace:',u));else prompt('Copia el enlace:',u)}
function compartirLibro(sl,tit,btn){const u=location.origin+'/libro/'+sl+'/';if(navigator.share)navigator.share({title:tit,url:u}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(()=>{const t=btn.querySelector('span');t.textContent='Enlace copiado';setTimeout(()=>{t.textContent='Compartir libro'},2000)}).catch(()=>prompt('Copia el enlace:',u));else prompt('Copia el enlace:',u)}
const okUrl=u=>/^https:\/\//.test(u||'')?u:'#';
const coverSrc=p=>p&&!/^(https?:|\/|data:)/.test(p)?p:(p&&/^https:/.test(p)?p:(p||'').replace(/^\//,''));
let B=[],BS={},CATS=[],AUTS=[],cfg={},groups='',shown=48;
let st={q:'',cat:'',aut:''};
function render_groups(){groups=`<a class="btn wa" href="${esc(okUrl(cfg.whatsapp))}" target="_blank" rel="noopener">${ic.wa}Grupo de WhatsApp</a><a class="btn tg" href="${esc(okUrl(cfg.telegram))}" target="_blank" rel="noopener">${ic.tg}Canal de Telegram</a>`;}
function nav(cur){const it=[['','Inicio',ic.home],['categorias','Categorías',ic.grid],['autores','Autores',ic.users]];
 const h=it.map(([k,l,i])=>`<a href="#${k}" data-k="${k}" class="nv${k===cur?' on':''}"${k===cur?' aria-current="page"':''}>${l}</a>`).join('');
 $('nav1').innerHTML=h;
 document.querySelectorAll('.nv').forEach(a=>a.onclick=e=>{if(!a.dataset.k){e.preventDefault();st={q:'',cat:'',aut:''};$('q').value='';history.pushState(null,'',location.pathname);route()}});}
// Autores con más títulos, como en libroscristianosx.com: los 21 con más libros,
// con su foto; si no tiene, la portada de su libro más nuevo; si no, sus iniciales.
function topAut(){
 const top=AUTS.filter(a=>a.libros>0).slice().sort((x,y)=>(y.libros-x.libros)||((x.id||1e9)-(y.id||1e9))).slice(0,21);
 if(!top.length)return'';
 return `<div class="atop-w" id="atop"><h3 class="at-h">Con más títulos</h3><ul class="atop">${top.map((a,i)=>{
  let src=a.foto||'';if(!src){const b=B.find(b=>b.p&&b.a.includes(a.nombre));if(b)src=b.p}
  const ini=a.nombre.replace(/[^\p{L}\s]/gu,' ').trim().split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('');
  const pic=src?`<img src="${esc(src)}" alt="" loading="${i<8?'eager':'lazy'}" decoding="async">`:`<span class="ini" aria-hidden="true">${esc(ini)}</span>`;
  return `<li><a href="#" data-v="${esc(a.nombre)}"><span class="av">${pic}</span><span class="n">${esc(a.nombre)}</span><span class="c">${a.libros} libros</span></a></li>`}).join('')}</ul></div>`}
function pick(kind){
 $('hero').hidden=true;
 const isC=kind==='categorias';
 const items=isC?CATS:AUTS;
 document.title=`${isC?'Categorías':'Autores'} | ${cfg.nombre||'Libros Cristianos X'}`;
 $('main').innerHTML=`<h2 class="ptitle">${isC?'Categorías':'Autores'}</h2>
 <label class="search small"><input id="pf" type="search" placeholder="${isC?'Buscar categoría':'Buscar autor'}" aria-label="${isC?'Buscar categoría':'Buscar autor'}" autocomplete="off"></label>
 ${isC?'':topAut()+'<nav class="abc" id="abc" aria-label="Índice alfabético" hidden></nav>'}<ul class="plist" id="pl"></ul>`;
 document.querySelectorAll('.atop a').forEach(a=>a.onclick=e=>{e.preventDefault();ir('',a.dataset.v)});
 const draw=()=>{const w=norm($('pf').value).trim();if($('atop'))$('atop').hidden=!!w;
  const it=x=>`<li><button class="pi" data-v="${esc(x.nombre)}"><span>${esc(x.nombre)}</span><b>${x.libros}</b></button></li>`;
  if(!isC&&!w){const G={};items.forEach(x=>{let l=norm(x.nombre).replace(/[^a-z0-9]/g,'')[0]||'#';l=/[a-z]/.test(l)?l.toUpperCase():'#';(G[l]=G[l]||[]).push(x)});const L=Object.keys(G).sort((a,b)=>a==='#'?1:b==='#'?-1:a.localeCompare(b));
   $('abc').innerHTML=L.map(l=>`<button type="button" data-l="${l}">${l}</button>`).join('');$('abc').hidden=false;
   $('pl').className='alist';$('pl').innerHTML=L.map(l=>`<li class="alet" id="letra-${l==='#'?'num':l}"><h3>${l}</h3><ul class="plist">${G[l].map(it).join('')}</ul></li>`).join('');
   $('abc').querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=$('letra-'+(b.dataset.l==='#'?'num':b.dataset.l));if(t)t.scrollIntoView({behavior:'smooth',block:'start'})});
  }else{if($('abc'))$('abc').hidden=true;$('pl').className='plist';$('pl').innerHTML=items.filter(x=>!w||norm(x.nombre).includes(w)).map(it).join('')||'<li class="empty">Sin resultados.</li>'}
  document.querySelectorAll('.pi').forEach(b=>b.onclick=()=>ir(isC?b.dataset.v:'',isC?'':b.dataset.v));};
 $('pf').oninput=draw;draw();scrollTo(0,0);
}
// Buscador: misma lógica que el buscador instantáneo de libroscristianosx.com (v1.1).
// Título > autor > categoría > palabras clave de la descripción; todas las palabras deben estar;
// ignora palabras vacías; corrige errores de escritura; si no hay nada, muestra libros parecidos.
// Pagefind hace de "búsqueda en la descripción completa": sus libros se suman al final.
const nw=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim();
const SW={de:1,del:1,la:1,las:1,el:1,los:1,en:1,y:1,e:1,o:1,a:1,al:1,con:1,por:1,para:1,un:1,una:1,que:1,lo:1};
let V=[],DS=null,TERM={C:[],A:[]};
function wordAt(t,k){let i=t.indexOf(k),best=0;while(i>-1){const s=i===0||t[i-1]===' ',e=i+k.length===t.length||t[i+k.length]===' ';if(s&&e)return 3;if(s)best=2;else if(!best)best=1;i=t.indexOf(k,i+1)}return best}
function dist(a,b,max){const la=a.length,lb=b.length;if(Math.abs(la-lb)>max)return max+1;let prev=[],prev2=null;for(let j=0;j<=lb;j++)prev[j]=j;
 for(let i=1;i<=la;i++){const cur=[i];let min=i;for(let j=1;j<=lb;j++){let t=prev[j-1]+(a[i-1]===b[j-1]?0:1);if(prev[j]+1<t)t=prev[j]+1;if(cur[j-1]+1<t)t=cur[j-1]+1;
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]&&prev2[j-2]+1<t)t=prev2[j-2]+1;cur[j]=t;if(t<min)min=t}if(min>max)return max+1;prev2=prev;prev=cur}return prev[lb]}
function pool(){return B.filter(b=>(!st.cat||b.c.includes(st.cat))&&(!st.aut||b.a.includes(st.aut)))}
function scoreAll(P,tk,nq,any){const out=[];
 for(const p of P){let s=0,hit=0,ok=true;
  for(const k of tk){let b=0,m=wordAt(p.nt,k);if(m===3)b=14;else if(m===2)b=10;else if(m===1&&k.length>2)b=4;
   m=wordAt(p.na,k);if(m===3&&b<9)b=9;else if(m===2&&b<7)b=7;else if(m===1&&k.length>2&&b<3)b=3;
   if(!b){m=wordAt(p.nc,k);if(m>1)b=2}
   if(!b&&p.nd&&k.length>3){m=wordAt(p.nd,k);if(m===3)b=1.5;else if(m===2)b=1}
   if(b){s+=b;hit++}else if(!any){ok=false;break}}
  if(!ok||!hit)continue;if(any)s+=hit*20;
  if(tk.length>1){if(p.nt.indexOf(nq)===0)s+=30;else if(wordAt(p.nt,nq)>1)s+=15}else if(p.nt.indexOf(nq)===0)s+=6;
  if(p.nt===nq)s+=25;if(p.na===nq)s+=12;s-=p.nt.length/400;out.push({p,s})}
 return out.sort((a,b)=>b.s-a.s||(a.p.t<b.p.t?-1:1))}
function fix(k){if(k.length<4)return k;const max=k.length>7?2:1;let best=k,bd=max+1;
 for(const v of V){if(v.indexOf(k)===0)return k;if(v[0]!==k[0])continue;const d=dist(k,v,max);if(d<bd){bd=d;best=v}}return best}
function termHits(list,tk,lim){return list.filter(x=>tk.every(k=>wordAt(x.x,k)>1)).sort((a,b)=>b.c-a.c).slice(0,lim)}
function search(q){let nq=nw(q),tk=nq?nq.split(' '):[];if(!tk.length)return null;
 const keep=tk.filter(w=>!SW[w]);if(keep.length&&keep.length<tk.length){tk=keep;nq=tk.join(' ')}
 const P=pool();let res=scoreAll(P,tk,nq,false),fx='';
 if(!res.length){const t2=tk.map(fix);if(t2.some((w,i)=>w!==tk[i])){const r2=scoreAll(P,t2,t2.join(' '),false);if(r2.length){res=r2;fx=t2.join(' ');tk=t2;nq=fx}}}
 let any=false;if(!res.length&&tk.length>1){res=scoreAll(P,tk,nq,true);any=res.length>0}
 return {r:res.map(x=>x.p),any,tk,nq,fx,au:st.aut?[]:termHits(TERM.A,tk,3),ca:st.cat?[]:termHits(TERM.C,tk,3)}}
function mark(title,tk){let s='',i;for(i=0;i<title.length;i++){const c=norm(title[i]);s+=c.length===1&&/[a-z0-9]/.test(c)?c:' '}
 const hit=[];for(const k of tk||[]){if(!k||k.length<2)continue;let p=s.indexOf(k);while(p>-1){if(p===0||s[p-1]===' '||k.length>2)for(i=p;i<p+k.length;i++)hit[i]=1;p=s.indexOf(k,p+1)}}
 let out='',on=false;for(i=0;i<title.length;i++){if(hit[i]&&!on){out+='<mark>';on=true}else if(!hit[i]&&on){out+='</mark>';on=false}out+=esc(title[i])}return out+(on?'</mark>':'')}
function results(){const R=search(st.q);return R?R.r:pool()}
// Pagefind: busca en la descripción completa y suma al final los libros que la búsqueda rápida no encontró.
let PF,pfTok=0,PFR={};
async function pfLoad(){if(PF===undefined){try{PF=await import('./pagefind/pagefind.js');await PF.options({basePath:new URL('pagefind/',location.href.split('#')[0]).href,excerptLength:0});await PF.init()}catch(e){PF=null}}return PF}
function loadDescr(){if(DS)return DS;DS=fetch('descr.json?t='+Math.floor(Date.now()/3e5)).then(r=>r.ok?r.json():null).then(e=>{if(e&&e.d&&e.d.length===B.length){B.forEach((b,i)=>b.nd=e.d[i]||'');if(st.q.trim()&&!location.hash.slice(1))list(true)}}).catch(()=>{});return DS}
// Inicio: cada 30 minutos el último libro de la lista pasa a ser el primero.
const ROT=18e5,ROT0=Date.UTC(2026,11,15,16,30);
// Un libro recién publicado desde el panel va primero durante 30 minutos; después rota como los demás.
function rot(L){const t=Date.now()/1e3,F=L.filter(b=>b.n&&t-b.n<1800);if(F.length)return F.concat(rot(L.filter(b=>!(b.n&&t-b.n<1800))));const n=L.length;if(!n)return L;const k=Math.floor((Date.now()-ROT0)/ROT)%n;return k>0?L.slice(n-k).concat(L.slice(0,n-k)):L}
function tick(){setTimeout(()=>{if(!location.hash.slice(1)&&!st.q.trim()&&!st.cat&&!st.aut)list(true);tick()},ROT-(Date.now()-ROT0)%ROT+500)}
function list(keep){
 $('hero').hidden=false; $('qx').hidden=!$('q').value; if(!keep) shown=48;
 const tok=++pfTok;
 const R=search(st.q);
 if(!R){const P=pool();paint(null,(!st.cat&&!st.aut)?rot(P):P);return}
 loadDescr();
 const key=(st.cat||'')+'|'+(st.aut||'')+'|'+R.nq;
 const long=/(^| )[a-z0-9]{4,}/.test(R.nq);
 const add=PFR[key]; let r=R.r;
 if(add&&add.length){const seen=new Set(r.map(b=>b.s));r=r.concat(add.filter(b=>!seen.has(b.s)))}
 paint(R,r,long&&!add);
 if(!long||add)return;
 (async()=>{try{
  const pf=await pfLoad(); if(!pf){PFR[key]=[];if(tok===pfTok)list(true);return}
  const f={}; if(st.cat)f.categoria=st.cat; if(st.aut)f.autor=st.aut;
  const res=await pf.search(R.nq,{filters:f});
  const ds=await Promise.all((res&&res.results||[]).slice(0,30).map(x=>x.data()));
  PFR[key]=ds.map(d=>BS[d.meta&&d.meta.s]).filter(Boolean);
  if(tok===pfTok)list(true);
 }catch(e){PFR[key]=[];if(tok===pfTok)list(true)}})();
}
function chips(title,L,k){return L.length?`<div class="sh">${title}</div><div class="chips">${L.map(x=>`<button class="chip" data-${k}="${esc(x.n)}">${esc(x.n)} <small>${x.c}</small></button>`).join('')}</div>`:''}
function pedir(t,extra){t=String(t||'').replace(/\s+/g,' ').trim().slice(0,120);
 return `<div class="pedir">${extra?'<p><b>¿No está el libro que buscas?</b></p>':`<p><b>No tenemos este libro:</b> ${esc(t)}</p>`}<p>Pídelo en nuestros grupos y lo buscamos para ti.</p><div class="groups">${groups}</div>${extra?'':'<small>También puedes probar con menos palabras o con el apellido del autor.</small>'}</div>`}
function paint(R,r,pend){
 const total=r.length, items=r.slice(0,shown), tk=R?R.tk:[];
 const label=st.aut?`Libros de ${esc(st.aut)}`:st.cat?`Categoría: ${esc(st.cat)}`:'';
 let top='';
 if(R){
  if(R.fx)top+=`<div class="fx">Mostrando resultados para <b>${esc(R.fx)}</b></div>`;
  if(R.any||(!total&&!R.au.length&&!R.ca.length))top+=(!total&&pend)?'<p class="empty">Buscando también en las descripciones…</p>':pedir(st.q);
  top+=chips('Autores',R.au,'aut')+chips('Categorías',R.ca,'cat');
 }
 $('main').innerHTML=`${st.cat||st.aut?'<div class="filters"><button class="chip" id="clr">Quitar filtros</button> <button class="chip" id="shf">Compartir enlace</button></div>':''}${top}
 ${total?`<div class="count">${R&&R.any?'Libros parecidos · ':label?label+' · ':''}${total.toLocaleString('es')} ${total===1?'libro':'libros'}</div><div class="grid">${items.map(b=>`<a class="card" href="#${esc(b.s)}">${b.p?`<img src="${esc(coverSrc(b.p))}" alt="Portada de ${esc(b.t)}" loading="lazy" width="320" height="480">`:'<div style="aspect-ratio:2/3;border-radius:8px;background:var(--soft)"></div>'}<h3>${mark(b.t,tk)}</h3><span>${esc(b.a.join(', '))}</span></a>`).join('')}</div>${total>shown?'<button class="more" id="more">Cargar más libros</button>':''}${R&&!R.any?pedir(st.q,true):''}`:(R?'':'<p class="empty">No hay libros en este filtro.</p>')}`;
 if($('clr'))$('clr').onclick=()=>{st.cat='';st.aut='';if(filtroDe(decodeURIComponent(location.hash.slice(1))))location.hash='';else list()};
 if($('shf'))$('shf').onclick=compartirFiltro;
 if($('more'))$('more').onclick=()=>{shown+=48;list(true)};
 document.querySelectorAll('#main [data-aut],#main [data-cat]').forEach(x=>x.onclick=()=>ir(x.dataset.cat||'',x.dataset.aut||''));
}
function pdfDe(b){if(b.k){try{return atob(b.k).split('').reverse().join('')}catch(e){return ''}}return b.pdf||''}
function okPdf(u){return typeof u==='string'&&/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\//.test(u)}
/* Descripción con «Contenido de esta guía»: cada punto enlaza a su sección, y las secciones salen como H1. */
const GSTOP=new Set('de del la las el los y o que en un una para con lo por su sus es como libro guia obra folleto'.split(' '));
const gpal=t=>t.split(' ').filter(w=>w.length>=3&&!GSTOP.has(w));
// Parecido: al menos la mitad de las palabras del punto aparecen al inicio del título de la sección.
function parec(w,c){const a=gpal(w);if(!a.length)return false;const b=new Set(gpal(c).slice(0,8));let n=0;for(const x of a)if(b.has(x)||[...b].some(y=>y.length>=5&&x.length>=5&&(y.startsWith(x.slice(0,5)))))n++;return a.length<=2?n===a.length:n>=Math.ceil(a.length*2/3)}
const secId=t=>'sec-'+norm(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
function guia(t,slug){
 const L=String(t||'').split(/\n+/).map(x=>x.trim()).filter(Boolean),i=L.findIndex(l=>/^contenido de esta gu[ií]a:?$/i.test(l));
 if(i<0)return para(t);
 let j=i+1;const items=[];while(j<L.length&&L[j].startsWith('- ')){items.push(L[j].slice(2).trim());j++}
 if(!items.length)return para(t);
 // Cada punto busca, en orden, la primera línea corta que empieza igual (p. ej. «De qué trata» → «De qué trata Aliéntame»).
 const B2=L.slice(j),at=new Map(),hit=new Set(),cl=x=>norm(x).replace(/[^a-z0-9ñ ]+/g,' ').replace(/\s+/g,' ').trim();let k=0;
 for(const x of items){const w=cl(x);if(!w)continue;for(let q=k;q<B2.length;q++){const l=B2[q];if(l.startsWith('- ')||l.length>140||/[.:!]$/.test(l)||(!/^¿/.test(x)&&(/[?]$/.test(l)||/^[¿¡]/.test(l))))continue;const c=cl(l);if(c===w||c.startsWith(w+' ')||parec(w,c)){at.set(q,secId(x));hit.add(secId(x));k=q+1;break}}}
 const rest=[];let ul=[];const flush=()=>{if(ul.length){rest.push(`<ul>${ul.join('')}</ul>`);ul=[]}};
 B2.forEach((l,q)=>{if(/^\[pdf_embed\b[^\]]*\]$/i.test(l))return;if(l.startsWith('- ')){ul.push(`<li>${esc(l.slice(2))}</li>`);return}flush();
  rest.push(at.has(q)?`<h1 class="sec" id="${at.get(q)}">${esc(l)}</h1>`:`<p>${esc(l)}</p>`)});
 flush();
 const lis=items.map(x=>{const id=secId(x);const to=hit.has(id)?id:(/^(libros relacionados|relacionados|seguir leyendo|para seguir leyendo|otros libros|lecturas relacionadas|mas libros|libros parecidos|si te gusto este libro)$/.test(norm(x))?'relh':'');
  return to?`<li><a class="toc-a" href="#${esc(slug)}" data-sec="${to}">${esc(x)}</a></li>`:`<li>${esc(x)}</li>`}).join('');
 return para(L.slice(0,i).join('\n'))+`<nav class="toc" aria-label="Contenido de esta guía"><p class="toc-t">${esc(L[i].replace(/:$/,''))}</p><ul>${lis}</ul></nav>`+rest.join('');
}
function para(t){
 const out=[];let ul=[];
 for(const line of String(t||'').split(/\n+/)){const l=line.trim();if(!l||/^\[pdf_embed\b[^\]]*\]$/i.test(l))continue;
  if(l.startsWith('- ')){ul.push(`<li>${esc(l.slice(2))}</li>`);continue}
  if(ul.length){out.push(`<ul>${ul.join('')}</ul>`);ul=[]}
  out.push(`<p>${esc(l)}</p>`)}
 if(ul.length)out.push(`<ul>${ul.join('')}</ul>`);return out.join('');
}
async function book(slug){
 $('hero').hidden=true; scrollTo(0,0);
 const s=B.find(x=>x.s===slug);
 let b=null; try{const r=await fetch(`content/libros/${encodeURIComponent(slug)}.json`);if(r.ok)b=await r.json()}catch(e){}
 if(!b&&!s){list();return}
 b=b||{titulo:s.t,portada:s.p,autores:s.a,categorias:s.c,resumen:s.r};
 document.title=`${b.titulo} | ${cfg.nombre||'Catálogo'}`;
 $('main').innerHTML=`<button class="back" id="bk">← Volver al catálogo</button><article class="book"><div>${b.portada?`<img src="${esc(coverSrc(b.portada))}" alt="Portada de ${esc(b.titulo)}">`:''}<button type="button" class="shr" id="shb"><svg viewBox="0 0 24 24" class="ln" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg><span>Compartir libro</span></button></div><div>
 <h2>${esc(b.titulo)}</h2>${(b.autores||[]).length?`<p class="by">de ${(b.autores||[]).map(a=>`<button class="au" data-a="${esc(a)}">${esc(a)}</button>`).join(', ')}</p>`:''}
 <div class="tags">${(b.categorias||[]).map(c=>`<button class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 ${para(b.resumen)}${b.descripcion?guia(b.descripcion,slug):''}
 <div class="join"><h3>¿Quieres este libro?</h3><p>${okPdf(pdfDe(b))?'Descárgalo directo o pídelo en nuestros grupos.':'Pídelo y recibe los nuevos títulos en nuestros grupos.'}</p><div class="groups">${okPdf(pdfDe(b))?`<a class="btn dl" role="button" tabindex="0" rel="nofollow noopener" data-k="${esc(btoa(pdfDe(b).split('').reverse().join('')))}">${ic.dl}Descargar directo${b.pdf_mb?` (PDF, ${esc(String(b.pdf_mb).replace('.',','))} MB)`:' (PDF)'}</a>`:''}${groups}</div></div></div></article>`;
 $('bk').onclick=()=>{location.hash=''};
 $('shb').onclick=()=>compartirLibro(slug,b.titulo,$('shb'));
 const dl=document.querySelector('.book .dl');if(dl){const go=()=>{const u=atob(dl.dataset.k).split('').reverse().join('');if(okPdf(u))location.href=u};dl.onclick=e=>{e.preventDefault();go()};dl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}}
 document.querySelectorAll('.au').forEach(x=>x.onclick=()=>ir('',x.dataset.a));
 document.querySelectorAll('.tags .chip').forEach(x=>x.onclick=()=>ir(x.dataset.cat,''));
 try{pintarRel(b,slug)}catch(e){}
 document.querySelectorAll('.toc-a').forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.dataset.sec);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})});
}
/* Libros relacionados: puntúa por marca (autor), categorías y palabras del título/descripción; elige 6 al azar entre los más parecidos. */
const RSTOP=new Set('para como sobre desde entre este esta estos estas todo todos toda todas cristiano cristiana cristianos libro libros autor edicion version volumen tomo parte nuestro nuestra nuestros cuando donde porque tambien puede pueden hacer tiene tienen ser sera fueron segun mismo misma cada otros otras sus que los las del una uno unos unas con por sin mas muy pero este ellos ellas dios'.split(' '));
const rpal=t=>{const w=new Set();for(const x of norm(t).replace(/[^a-z0-9]+/g,' ').split(' '))if(x.length>=5&&!RSTOP.has(x))w.add(x);return w};
let RIDX=null;
function relacionados(b,slug,n){if(!RIDX)RIDX=B.map(x=>({x,w:rpal(x.t+' '+(x.r||''))}));
 const A=new Set(b.autores||[]),C=new Set(b.categorias||[]),W=rpal((b.titulo||'')+' '+(b.resumen||'')+' '+String(b.descripcion||'').slice(0,1500));
 const sc=[];for(const {x,w} of RIDX){if(x.s===slug)continue;let p=0;
  for(const a of x.a)if(A.has(a))p+=6;for(const c of x.c)if(C.has(c))p+=2;let k=0;for(const y of w)if(W.has(y)&&++k>=6)break;p+=k;
  if(p>=2)sc.push([p+Math.random()*1.5,x]);}
 sc.sort((a,b)=>b[0]-a[0]);const top=sc.slice(0,30).map(z=>z[1]);
 for(let i=top.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[top[i],top[j]]=[top[j],top[i]]}
 const out=[],aut={};for(const x of top){const k=x.a[0]||'';if(A.has(k)&&(aut[k]||0)>=3)continue;aut[k]=(aut[k]||0)+1;out.push(x);if(out.length>=n)break}
 for(const x of top)if(out.length<n&&!out.includes(x))out.push(x);
 return out}
function pintarRel(b,slug){const r=relacionados(b,slug,6);if(!r.length)return;const sec=document.createElement('section');sec.className='rel';sec.setAttribute('aria-labelledby','relh');
 sec.innerHTML=`<h3 id="relh">Libros relacionados</h3><div class="grid">${r.map(x=>`<a class="card" href="#${esc(x.s)}">${x.p?`<img src="${esc(coverSrc(x.p))}" alt="Portada de ${esc(x.t)}" loading="lazy" decoding="async" width="320" height="480">`:'<div style="aspect-ratio:2/3;border-radius:8px;background:var(--soft)"></div>'}<h3>${esc(x.t)}</h3><span>${esc(x.a.join(', '))}</span></a>`).join('')}</div>`;
 $('main').appendChild(sec)}
function route(){const s=decodeURIComponent(location.hash.slice(1));const F=filtroDe(s);if(F){nav(F.aut?'autores':'categorias');if(F.cat!==st.cat||F.aut!==st.aut){st={q:'',cat:F.cat,aut:F.aut};$('q').value=''}document.title=`${F.aut?'Libros de '+F.aut:F.cat?'Categoría: '+F.cat:'Catálogo'} | ${cfg.nombre||'Libros Cristianos X'}`;list(true);return}nav(s==='categorias'||s==='autores'?s:s?'x':'');if(s==='categorias'||s==='autores')pick(s);else if(s)book(s);else{st.cat='';st.aut='';document.title=`${cfg.nombre||'Libros'}: catálogo de libros cristianos`;list(true)}}
$('qx').onclick=()=>{$('q').value='';st.q='';$('qx').hidden=true;list();$('q').focus()};
$('q').addEventListener('input',()=>{st.q=$('q').value;$('qx').hidden=!st.q;if(location.hash.length>1&&!filtroDe(decodeURIComponent(location.hash.slice(1))))history.replaceState(null,'',location.pathname);list()});
$('logo').onclick=e=>{e.preventDefault();st={q:'',cat:'',aut:''};$('q').value='';history.replaceState(null,'',location.pathname);list()};
addEventListener('hashchange',route);
(async()=>{
 try{cfg=await (await fetch('config.json')).json()}catch(e){}
 $('logo').textContent=cfg.nombre||'Libros Cristianos X';if(cfg.titular)$('h1').textContent=cfg.titular;$('intro').textContent=cfg.texto||'';
 render_groups();
 const d=await (await fetch('data.json?t='+Math.floor(Date.now()/3e5))).json();
 B=d.libros;const VV={};B.forEach(b=>{BS[b.s]=b;b.nt=nw(b.t);b.na=nw(b.a.join(' '));b.nc=nw(b.c.join(' '));(b.nt+' '+b.na).split(' ').forEach(w=>{if(w.length>2)VV[w]=1})});V=Object.keys(VV);
 const cnt={};B.forEach(b=>b.c.forEach(c=>cnt[c]=(cnt[c]||0)+1));
 CATS=Object.keys(cnt).sort((x,y)=>x.localeCompare(y,'es')).map(n=>({nombre:n,libros:cnt[n]}));
 const ca={};B.forEach(b=>b.a.forEach(a=>ca[a]=(ca[a]||0)+1));const AI={};(d.autores||[]).forEach(a=>AI[a.nombre]=a);AUTS=Object.keys(ca).sort((x,y)=>x.localeCompare(y,'es')).map(n=>({nombre:n,libros:ca[n],id:(AI[n]||{}).id,foto:(AI[n]||{}).foto}));
 TERM={C:CATS.map(x=>({n:x.nombre,c:x.libros,x:nw(x.nombre)})),A:AUTS.map(x=>({n:x.nombre,c:x.libros,x:nw(x.nombre)}))};
 $('foot').textContent=`${B.length.toLocaleString('es')} libros · ${cfg.nombre||''}`;
 route();tick();
})();
}

/* Protección de imágenes: sin clic derecho, sin arrastrar y sin menú al mantener presionado. */
['contextmenu','dragstart'].forEach(ev=>document.addEventListener(ev,e=>{if(e.target&&e.target.tagName==='IMG')e.preventDefault()},true));
