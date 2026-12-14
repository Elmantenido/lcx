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
const okUrl=u=>/^https:\/\//.test(u||'')?u:'#';
const coverSrc=p=>p&&!/^(https?:|\/|data:)/.test(p)?p:(p&&/^https:/.test(p)?p:(p||'').replace(/^\//,''));
let B=[],BS={},CATS=[],AUTS=[],cfg={},groups='',shown=48;
let st={q:'',cat:'',aut:''};
function render_groups(){groups=`<a class="btn wa" href="${esc(okUrl(cfg.whatsapp))}" target="_blank" rel="noopener">${ic.wa}Grupo de WhatsApp</a><a class="btn tg" href="${esc(okUrl(cfg.telegram))}" target="_blank" rel="noopener">${ic.tg}Canal de Telegram</a>`;}
function nav(cur){const it=[['','Inicio',ic.home],['categorias','Categorías',ic.grid],['autores','Autores',ic.users]];
 const h=it.map(([k,l,i])=>`<a href="#${k}" data-k="${k}" class="nv${k===cur?' on':''}"${k===cur?' aria-current="page"':''}>${l}</a>`).join('');
 $('nav1').innerHTML=h;
 document.querySelectorAll('.nv').forEach(a=>a.onclick=e=>{if(!a.dataset.k){e.preventDefault();st={q:'',cat:'',aut:''};$('q').value='';history.pushState(null,'',location.pathname);route()}});}
function pick(kind){
 $('hero').hidden=true;
 const isC=kind==='categorias';
 const items=isC?CATS:AUTS;
 document.title=`${isC?'Categorías':'Autores'} | ${cfg.nombre||'Libros Cristianos X'}`;
 $('main').innerHTML=`<h2 class="ptitle">${isC?'Categorías':'Autores'}</h2>
 <label class="search small"><input id="pf" type="search" placeholder="${isC?'Buscar categoría':'Buscar autor'}" aria-label="${isC?'Buscar categoría':'Buscar autor'}" autocomplete="off"></label>
 <ul class="plist" id="pl"></ul>`;
 const draw=()=>{const w=norm($('pf').value).trim();
  $('pl').innerHTML=items.filter(x=>!w||norm(x.nombre).includes(w)).map(x=>`<li><button class="pi" data-v="${esc(x.nombre)}"><span>${esc(x.nombre)}</span><b>${x.libros}</b></button></li>`).join('')||'<li class="empty">Sin resultados.</li>';
  document.querySelectorAll('.pi').forEach(b=>b.onclick=()=>{st={q:'',cat:isC?b.dataset.v:'',aut:isC?'':b.dataset.v};$('q').value='';history.pushState(null,'',location.pathname);route();scrollTo(0,0)});};
 $('pf').oninput=draw;draw();scrollTo(0,0);
}
function hi(t){const w=norm(st.q).trim();if(!w)return esc(t);const n=norm(t),i=n.indexOf(w);if(i<0)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+w.length))+'</mark>'+esc(t.slice(i+w.length))}
function results(){
 const words=norm(st.q).split(/\s+/).filter(Boolean);
 if(!words.length) return B.filter(b=>(!st.cat||b.c.includes(st.cat))&&(!st.aut||b.a.includes(st.aut)));
 const sc=[];
 for(const b of B){
  if(st.cat&&!b.c.includes(st.cat))continue; if(st.aut&&!b.a.includes(st.aut))continue;
  if(!words.every(w=>b.x.includes(w)))continue;
  let s=0;for(const w of words){if(b.nt.includes(w))s+=3;if(b.na.includes(w))s+=2}
  sc.push([s,b]);
 }
 return sc.sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
}
// Pagefind busca también dentro de las descripciones completas. Mientras carga,
// o si falla, se usa la búsqueda local (título, autor, categoría y resumen).
let PF,pfTok=0;
async function pfLoad(){if(PF===undefined){try{PF=await import('./pagefind/pagefind.js');await PF.options({basePath:new URL('pagefind/',location.href.split('#')[0]).href,excerptLength:0});await PF.init()}catch(e){PF=null}}return PF}
function list(keep){
 $('hero').hidden=false; $('qx').hidden=!$('q').value; if(!keep) shown=48;
 const tok=++pfTok;
 const r=results();
 paint(r.slice(0,shown),r.length);
 if(!st.q.trim())return;
 (async()=>{try{
  const pf=await pfLoad(); if(!pf||tok!==pfTok)return;
  const f={}; if(st.cat)f.categoria=st.cat; if(st.aut)f.autor=st.aut;
  const res=await pf.search(st.q,{filters:f}); if(tok!==pfTok||!res||res.results.length<r.length)return;
  const ds=await Promise.all(res.results.slice(0,shown).map(x=>x.data())); if(tok!==pfTok)return;
  const items=ds.map(d=>BS[d.meta&&d.meta.s]).filter(Boolean);
  if(items.length)paint(items,res.results.length);
 }catch(e){}})();
}
function paint(items,total){
 const r=items;
 const label=st.aut?`Libros de ${esc(st.aut)}`:st.cat?`Categoría: ${esc(st.cat)}`:'';
 $('main').innerHTML=`${st.cat||st.aut?'<div class="filters"><button class="chip" id="clr">Quitar filtros</button></div>':''}
 <div class="count">${label?label+' · ':''}${total.toLocaleString('es')} ${total===1?'libro':'libros'}</div>
 ${total?`<div class="grid">${items.map(b=>`<a class="card" href="#${esc(b.s)}">${b.p?`<img src="${esc(coverSrc(b.p))}" alt="Portada de ${esc(b.t)}" loading="lazy" width="320" height="480">`:'<div style="aspect-ratio:2/3;border-radius:8px;background:var(--soft)"></div>'}<h3>${hi(b.t)}</h3><span>${hi(b.a.join(', '))}</span></a>`).join('')}</div>${total>shown?'<button class="more" id="more">Cargar más libros</button>':''}`:'<p class="empty">No hay libros con esa búsqueda. Prueba con otra palabra.</p>'}`;
 if($('clr'))$('clr').onclick=()=>{st.cat='';st.aut='';list()};
 if($('more'))$('more').onclick=()=>{shown+=48;list(true)};
}
function pdfDe(b){if(b.k){try{return atob(b.k).split('').reverse().join('')}catch(e){return ''}}return b.pdf||''}
function okPdf(u){return typeof u==='string'&&/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/download\//.test(u)}
function para(t){
 const out=[];let ul=[];
 for(const line of String(t||'').split(/\n+/)){const l=line.trim();if(!l)continue;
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
 $('main').innerHTML=`<button class="back" id="bk">← Volver al catálogo</button><article class="book"><div>${b.portada?`<img src="${esc(coverSrc(b.portada))}" alt="Portada de ${esc(b.titulo)}">`:''}</div><div>
 <h2>${esc(b.titulo)}</h2>${(b.autores||[]).length?`<p class="by">de ${(b.autores||[]).map(a=>`<button class="au" data-a="${esc(a)}">${esc(a)}</button>`).join(', ')}</p>`:''}
 <div class="tags">${(b.categorias||[]).map(c=>`<button class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 ${para(b.resumen)}${b.descripcion?para(b.descripcion):''}
 <div class="join"><h3>¿Quieres este libro?</h3><p>${okPdf(pdfDe(b))?'Descárgalo directo o pídelo en nuestros grupos.':'Pídelo y recibe los nuevos títulos en nuestros grupos.'}</p><div class="groups">${okPdf(pdfDe(b))?`<a class="btn dl" role="button" tabindex="0" rel="nofollow noopener" data-k="${esc(btoa(pdfDe(b).split('').reverse().join('')))}">${ic.dl}Descargar directo${b.pdf_mb?` (PDF, ${esc(String(b.pdf_mb).replace('.',','))} MB)`:' (PDF)'}</a>`:''}${groups}</div></div></div></article>`;
 $('bk').onclick=()=>{location.hash=''};
 const dl=document.querySelector('.book .dl');if(dl){const go=()=>{const u=atob(dl.dataset.k).split('').reverse().join('');if(okPdf(u))location.href=u};dl.onclick=e=>{e.preventDefault();go()};dl.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}}
 document.querySelectorAll('.au').forEach(x=>x.onclick=()=>{st={q:'',cat:'',aut:x.dataset.a};$('q').value='';location.hash=''});
 document.querySelectorAll('.tags .chip').forEach(x=>x.onclick=()=>{st={q:'',cat:x.dataset.cat,aut:''};$('q').value='';location.hash=''});
}
function route(){const s=decodeURIComponent(location.hash.slice(1));nav(s==='categorias'||s==='autores'?s:s?'x':'');if(s==='categorias'||s==='autores')pick(s);else if(s)book(s);else{document.title=`${cfg.nombre||'Libros'}: catálogo de libros cristianos`;list(true)}}
$('qx').onclick=()=>{$('q').value='';st.q='';$('qx').hidden=true;list();$('q').focus()};
$('q').addEventListener('input',()=>{st.q=$('q').value;$('qx').hidden=!st.q;if(location.hash.length>1)history.replaceState(null,'',location.pathname);list()});
$('logo').onclick=e=>{e.preventDefault();st={q:'',cat:'',aut:''};$('q').value='';history.replaceState(null,'',location.pathname);list()};
addEventListener('hashchange',route);
(async()=>{
 try{cfg=await (await fetch('config.json')).json()}catch(e){}
 $('logo').textContent=cfg.nombre||'Libros Cristianos X';if(cfg.titular)$('h1').textContent=cfg.titular;$('intro').textContent=cfg.texto||'';
 render_groups();
 const d=await (await fetch('data.json')).json();
 B=d.libros;B.forEach(b=>{BS[b.s]=b;b.nt=norm(b.t);b.na=norm(b.a.join(' '));b.x=norm([b.t,b.a.join(' '),b.c.join(' '),b.r].join(' '))});
 const cnt={};B.forEach(b=>b.c.forEach(c=>cnt[c]=(cnt[c]||0)+1));
 CATS=Object.keys(cnt).sort((x,y)=>x.localeCompare(y,'es')).map(n=>({nombre:n,libros:cnt[n]}));
 const ca={};B.forEach(b=>b.a.forEach(a=>ca[a]=(ca[a]||0)+1));AUTS=Object.keys(ca).sort((x,y)=>x.localeCompare(y,'es')).map(n=>({nombre:n,libros:ca[n]}));
 $('foot').textContent=`${B.length.toLocaleString('es')} libros · ${cfg.nombre||''}`;
 route();
})();
}
