/* Pedir un libro + métricas anónimas. Peticiones: si config.json tiene peticiones_url. Visitas, descargas y clics: GoatCounter si tiene goatcounter; si no, la hoja. */
(()=>{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const rid=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36);
const movil=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'mobile':'desktop';
let URL_='',GC='',B=null,EST={},FILAS=null;
const store=(k,n)=>{try{const s=window[n];let v=s.getItem(k);if(!v){v=rid();s.setItem(k,v);}return v;}catch(e){return rid();}};
const VIS=store('lcx_u','localStorage'),SES=store('lcx_s','sessionStorage');
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){return null;}};
const slugActual=()=>{const s=decodeURIComponent(location.hash.slice(1));return s==='categorias'||s==='autores'?'/'+s:s;};

/* ---------- Métricas ---------- */
let activo=0,desde=document.visibilityState==='visible'?Date.now():0,ultima='';
function enviar(o,beacon){if(GC){gcEvento(o);return;}if(!URL_)return;const body=JSON.stringify({k:'m',s:SES,u:VIS,dv:movil,...o});
 try{if(beacon&&navigator.sendBeacon){navigator.sendBeacon(URL_,new Blob([body],{type:'text/plain'}));return;}
  fetch(URL_,{method:'POST',body,headers:{'Content-Type':'text/plain'},keepalive:true,mode:'no-cors'}).catch(()=>{});}catch(e){}}
function vista(){const p=slugActual()||'/';if(p===ultima)return;ultima=p;
 let r='';try{const h=document.referrer&&new URL(document.referrer).hostname;if(h&&h!==location.hostname)r=h;}catch(e){}
 let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
 enviar({e:'v',p,z,l:(navigator.language||''),r:ss('lcx_r')?'':r});ss('lcx_r','1');}
/* Suma el tiempo con la página a la vista y lo envía al salir u ocultarla. */
function tiempo(){if(document.visibilityState==='visible'){desde=Date.now();return;}cerrarTiempo();}
function cerrarTiempo(){if(!desde)return;activo=(Date.now()-desde)/1000;desde=0;
 const t=activo+Number(ss('lcx_t')||0);ss('lcx_t',String(t));activo=0;
 if(t>=1)enviar({e:'f',p:slugActual()||'/',x:Math.round(t)},true);}
document.addEventListener('visibilitychange',tiempo);
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;const s=slugActual();
 const tipo=a.classList.contains('dl')?'d':a.classList.contains('wa')?'w':a.classList.contains('tg')?'t':'';
 if(tipo)enviar({e:tipo,p:s&&s[0]!=='/'?s:''},true);},true);

/* ---------- GoatCounter (si config.json tiene goatcounter) ---------- */
const gcRuta=()=>{const s=slugActual();return !s?'/':s[0]==='/'?s:'/libro/'+s;};
function gcContar(o){const g=window.goatcounter;if(g&&g.count)try{g.count(o);}catch(e){}}
function gcVista(){gcContar({path:gcRuta(),title:document.title});}
function gcEvento(o){const n={d:'descarga',t:'telegram',w:'whatsapp',k:'donar'}[o.e];if(!n)return;
 gcContar({path:n+'/'+(o.p||'sin-libro'),title:n[0].toUpperCase()+n.slice(1)+': '+(o.p||'sin libro'),event:true});}
function gcIniciar(){const sc=document.createElement('script');sc.async=true;sc.src='https://gc.zgo.at/count.js';
 sc.dataset.goatcounter='https://'+GC+'.goatcounter.com/count';sc.dataset.goatcounterSettings='{"no_onload":true}';
 sc.onload=()=>{gcVista();addEventListener('hashchange',()=>{if(gcRuta()!==gcIniciar.u){gcIniciar.u=gcRuta();gcVista();}});};gcIniciar.u=gcRuta();
 document.head.appendChild(sc);}

/* ---------- Pedir un libro ---------- */
const STOP=new Set('libro libros pdf descargar gratis para como sobre desde entre este esta todo todos cristiano cristianos edicion version completo tomo volumen quiero necesito busco'.split(' '));
function palabras(t){let n=' '+norm(t)+' ';for(const s of [' por ',' del autor ',' autor ']){const p=n.lastIndexOf(s);if(p>12)n=n.slice(0,p);}
 const w=[];for(const x of n.trim().split(' '))if((x.length>=4||(x.length>=2&&/^\d+$/.test(x)))&&!STOP.has(x)&&!w.includes(x))w.push(x);return w;}
function coinciden(t,max){if(!B)return [];const w=palabras(t);if(!w.length)return [];const tn=norm(t);
 for(const ws of w.length===1?[w]:[w.slice(0,4),w.slice(0,3),w.slice(0,2)]){const r=B.filter(b=>ws.every(x=>b.nt.includes(x)));
  if(r.length)return r.sort((a,b)=>(b.nt===tn)-(a.nt===tn)||a.t.length-b.t.length).slice(0,max);if(ws.length<=2)break;}return [];}
const coverSrc=p=>/^https:\/\//.test(p||'')?p:String(p||'').replace(/^\/+/,'');
async function libros(){if(B)return B;try{const d=await (await fetch('data.json')).json();B=d.libros.map(b=>({...b,nt:norm(b.t)}));}catch(e){B=[];}return B;}
async function filas(){if(FILAS)return FILAS;
 if(!URL_){try{const j=await (await fetch('peticiones.json',{cache:'no-cache'})).json();FILAS=(j.lista||[]).map(x=>[x.fecha,x.titulo,norm(x.titulo)]);}catch(e){FILAS=[];}return FILAS;}
 try{const j=await (await fetch(URL_)).json();FILAS=j.filas||[];}catch(e){FILAS=[];}return FILAS;}

function css(){const s=document.createElement('style');s.textContent=`
.lcxp-ov{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}
.lcxp-box{position:relative;width:100%;max-width:520px;max-height:92vh;overflow:auto;background:var(--bg);color:var(--ink);border-radius:16px;padding:22px 20px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
.lcxp-box h2{margin:0 40px 6px 0;font-size:22px}.lcxp-box p{margin:0 0 12px;color:var(--mut)}
.lcxp-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:var(--soft);color:var(--ink);font-size:22px;cursor:pointer}
.lcxp-box label{display:block;font-weight:700;margin:6px 0}
.lcxp-box input[type=text]{width:100%;min-height:48px;padding:10px 12px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:16px}
.lcxp-box input[type=text]:focus{outline:0;border-color:#1A5FD6}
.lcxp-send{width:100%;margin-top:14px;min-height:48px;border:0;border-radius:10px;background:#1A5FD6;color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer}.lcxp-send[disabled]{opacity:.6}
.lcxp-sug{margin:12px 0 0;padding:12px;border-radius:10px;background:light-dark(#EEF6EE,#14271c)}.lcxp-sug b{display:block;margin-bottom:6px;color:light-dark(#14713F,#7fd49b)}
.lcxp-sug a{display:flex;gap:10px;align-items:center;padding:6px 0;color:var(--ink);text-decoration:none;font-weight:600}.lcxp-sug img{width:34px;height:50px;object-fit:cover;border-radius:4px}
.lcxp-sug small{display:block;color:light-dark(#14713F,#7fd49b);font-weight:700}
.lcxp-cnt{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:light-dark(#FFF6E0,#2b2410);color:light-dark(#7A5A00,#f2cf73);font-weight:600}
.lcxp-msg{margin:12px 0 0;font-weight:700}.lcxp-ok{color:light-dark(#14713F,#7fd49b)}.lcxp-err{color:light-dark(#B32D2E,#ff8f8f)}
.lcxp-hp{position:absolute;left:-9999px}
.lcxp-cta{margin:24px 0;padding:16px 18px;border-radius:14px;background:var(--soft);display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;max-width:640px}
.lcxp-cta b{font-size:17px}.lcxp-cta button,.lcxp-link{min-height:44px;padding:0 18px;border:2px solid #1A5FD6;border-radius:10px;background:transparent;color:light-dark(#1A5FD6,#8fb4ff);font:inherit;font-weight:700;cursor:pointer}
.lcxp-link{border:0;padding:0;min-height:0;text-decoration:underline}
.nv.lcxp-nv{cursor:pointer}`;document.head.appendChild(s);}

async function abrir(pre){
 const ov=document.createElement('div');ov.className='lcxp-ov';
 ov.innerHTML=`<div class="lcxp-box" role="dialog" aria-modal="true" aria-labelledby="lcxp-h"><button class="lcxp-x" aria-label="Cerrar">×</button>
 <h2 id="lcxp-h">Pedir un libro</h2><p>Escribe el título y, si puedes, el autor. Lo tomaremos en cuenta para subirlo.</p>
 <form><label for="lcxp-t">Título del libro a pedir</label><input id="lcxp-t" type="text" maxlength="120" autocomplete="off" placeholder="Ej.: Conociendo al Espíritu Santo, J. C. Harrigan">
 <input class="lcxp-hp" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
 <div id="lcxp-s"></div><button class="lcxp-send" type="submit">Enviar pedido</button><div class="lcxp-msg" id="lcxp-m" role="status"></div></form></div>`;
 document.body.appendChild(ov);const prev=document.activeElement,inp=$('lcxp-t');
 const cerrar=()=>{ov.remove();removeEventListener('keydown',esc_);prev&&prev.focus&&prev.focus();};
 const esc_=e=>{if(e.key==='Escape')cerrar();};addEventListener('keydown',esc_);
 ov.onclick=e=>{if(e.target===ov||e.target.closest('.lcxp-x'))cerrar();};
 inp.value=pre||'';inp.focus();await libros();filas();
 let tm;const sug=()=>{clearTimeout(tm);tm=setTimeout(async()=>{const t=inp.value.trim();let h='';
  if(t.length>=4){const c=coinciden(t,3);if(c.length)h+=`<div class="lcxp-sug"><b>¿Es alguno de estos? Ya está en el sitio:</b>${c.map(b=>`<a href="#${esc(b.s)}" data-go>${b.p?`<img src="${esc(coverSrc(b.p))}" alt="">`:''}<span>${esc(b.t)}<small>Ver y descargar gratis</small></span></a>`).join('')}</div>`;
   const tn=norm(t),n=(await filas()).filter(r=>r[2]===tn).length;if(n)h+=`<div class="lcxp-cnt">${n===1?'1 persona ya lo pidió':n+' personas ya lo pidieron'}. Tu pedido suma para subirlo antes.</div>`;}
  $('lcxp-s').innerHTML=h;$('lcxp-s').querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>cerrar());},250);};
 inp.oninput=sug;if(pre)sug();
 ov.querySelector('form').onsubmit=async e=>{e.preventDefault();const t=inp.value.replace(/\s+/g,' ').trim(),m=$('lcxp-m'),bt=ov.querySelector('.lcxp-send');
  if(norm(t).length<3){m.className='lcxp-msg lcxp-err';m.textContent='Escribe el título del libro.';return;}
  const ya=EST[norm(t)];if(ya&&ya.estado==='subido'&&ya.slug){m.className='lcxp-msg lcxp-ok';m.innerHTML=`¡Ya lo tenemos! <a href="#${esc(ya.slug)}">Ver y descargar gratis</a>`;m.querySelector('a').onclick=()=>cerrar();return;}
  bt.disabled=true;bt.textContent='Enviando…';
  if(!URL_){/* Sin hoja: el pedido va como evento a GoatCounter (sin claves) y el repositorio lo copia a peticiones.json. */
   if(ov.querySelector('[name=web]').value||!window.goatcounter||!window.goatcounter.count){m.className='lcxp-msg lcxp-err';m.textContent='No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.';bt.disabled=false;bt.textContent='Enviar pedido';return;}
   gcContar({path:'peticion/'+(movil==='mobile'?'m':'d')+'-'+Date.now().toString(36)+'-'+rid().slice(0,6),title:t.slice(0,150),event:true});
   const n=(await filas()).filter(r=>r[2]===norm(t)).length;
   m.className='lcxp-msg lcxp-ok';m.textContent='¡Pedido recibido! Gracias. '+(n?`Con el tuyo ya son ${n+1} pedidos de este libro.`:'Te avisaremos en nuestros grupos cuando lo subamos.');
   inp.value='';$('lcxp-s').innerHTML='';bt.textContent='Enviar otro pedido';bt.disabled=false;return;}
  try{const r=await fetch(URL_,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({t,q:(($('q')||{}).value||'').slice(0,120),d:movil,v:VIS,web:ov.querySelector('[name=web]').value})});
   const j=await r.json();if(!j.ok)throw new Error(j.message||'');
   m.className='lcxp-msg lcxp-ok';m.textContent='¡Pedido recibido! Gracias. '+(j.otros?`Con el tuyo ya son ${j.otros+1} pedidos de este libro.`:'Te avisaremos en nuestros grupos cuando lo subamos.');
   inp.value='';$('lcxp-s').innerHTML='';FILAS=null;bt.textContent='Enviar otro pedido';bt.disabled=false;}
  catch(err){m.className='lcxp-msg lcxp-err';m.textContent=err.message||'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.';bt.disabled=false;bt.textContent='Enviar pedido';}};}

const cta=()=>{const d=document.createElement('div');d.className='lcxp-cta';d.innerHTML='<b>¿No encuentras el libro que buscas?</b><button type="button">Pídelo</button>';d.querySelector('button').onclick=()=>abrir((($('q')||{}).value||'').trim());return d;};
function puntos(){
 const n=$('nav1');if(n&&!n.querySelector('.lcxp-nv')){const a=document.createElement('a');a.href='#';a.className='nv lcxp-nv';a.textContent='Pedir un libro';a.onclick=e=>{e.preventDefault();abrir();};n.appendChild(a);}
 const m=$('main');if(m&&!m.querySelector('.lcxp-cta')&&!m.querySelector('.load')){const art=m.querySelector('article');
  if(art)art.after(cta());else if(m.querySelector('.grid,.empty'))m.appendChild(cta());}
 const f=$('foot');if(f&&!f.querySelector('.lcxp-link')&&f.textContent.trim()){const b=document.createElement('button');b.className='lcxp-link';b.type='button';b.textContent='Pedir un libro';b.onclick=()=>abrir();f.append(' · ',b);}}

/* ---------- Donar con Ko-fi (si config.json tiene kofi.usuario) ---------- */
/* modo: "pagina" abre ko-fi.com en otra pestaña; "ventana" abre el panel oficial de Ko-fi dentro del catálogo;
   "widget" además muestra el botón flotante oficial de Ko-fi en la esquina. El pago se hace siempre en Ko-fi. */
function kofi(k){const u=String(k.usuario||'').trim();if(!/^[A-Za-z0-9_]{2,50}$/.test(u))return;
 const url='https://ko-fi.com/'+u,modo=['pagina','ventana','widget'].includes(k.modo)?k.modo:'pagina';
 const texto=String(k.texto||'').trim().slice(0,30);
 document.querySelectorAll('a.don').forEach(a=>{a.href=url;if(texto){const t=[...a.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent=texto;a.setAttribute('aria-label',texto);}
  a.addEventListener('click',ev=>{enviar({e:'k',p:slugActual()||'portada'});if(modo==='pagina')return;ev.preventDefault();ventana(u,texto||'Donar');});});
 if(modo==='widget'){const sc=document.createElement('script');sc.src='https://storage.ko-fi.com/cdn/scripts/overlay-widget.js';sc.async=true;
  sc.onload=()=>{try{window.kofiWidgetOverlay.draw(u,{'type':'floating-chat','floating-chat.donateButton.text':texto||'Donar','floating-chat.donateButton.background-color':'#fbbf77','floating-chat.donateButton.text-color':'#3a2405'});}catch(e){}};document.head.appendChild(sc);}}
function ventana(u,titulo){if($('lcxk'))return;const st=document.createElement('style');st.id='lcxk-css';
 st.textContent='#lcxk{position:fixed;inset:0;background:rgba(14,17,22,.6);z-index:1000;display:flex;align-items:center;justify-content:center;padding:12px}#lcxk .bx{background:#fff;border-radius:16px;width:min(420px,100%);max-height:calc(100vh - 24px);display:flex;flex-direction:column;overflow:hidden}#lcxk .hd{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;font-weight:700;color:#111}#lcxk button{border:0;background:#eef0f3;border-radius:999px;width:36px;height:36px;font-size:20px;cursor:pointer}#lcxk iframe{border:0;width:100%;height:640px;max-height:calc(100vh - 120px)}#lcxk a{display:block;text-align:center;padding:10px;font-size:14px;color:#1d4ed8}';
 if(!$('lcxk-css'))document.head.appendChild(st);
 const ov=document.createElement('div');ov.id='lcxk';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',titulo);
 ov.innerHTML=`<div class="bx"><div class="hd"><span>${esc(titulo)}</span><button type="button" aria-label="Cerrar">×</button></div><iframe title="${esc(titulo)} con Ko-fi" src="https://ko-fi.com/${u}/?hidefeed=true&widget=true&embed=true&preview=true" allow="payment"></iframe><a href="https://ko-fi.com/${u}" target="_blank" rel="noopener">Abrir en Ko-fi</a></div>`;
 const cerrar=()=>{ov.remove();removeEventListener('keydown',esc_);};const esc_=e=>{if(e.key==='Escape')cerrar();};
 ov.onclick=e=>{if(e.target===ov||e.target.closest('button'))cerrar();};addEventListener('keydown',esc_);document.body.appendChild(ov);ov.querySelector('button').focus();}

(async()=>{
 let cfg={};try{cfg=await (await fetch('config.json',{cache:'no-cache'})).json();}catch(e){}
 URL_=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(cfg.peticiones_url||'')?cfg.peticiones_url:'';
 GC=/^[a-z0-9][a-z0-9-]{1,49}$/.test(cfg.goatcounter||'')?cfg.goatcounter:'';
 if(GC)gcIniciar();
 if(cfg.kofi)kofi(cfg.kofi);
 if(!URL_&&!GC)return;
 try{EST=((await (await fetch('peticiones.json',{cache:'no-cache'})).json()).estados)||{};}catch(e){}
 css();puntos();new MutationObserver(puntos).observe(document.body,{childList:true,subtree:true});
 if(!URL_)return;
 vista();addEventListener('hashchange',vista);addEventListener('popstate',vista);
 addEventListener('pagehide',cerrarTiempo);
})();
})();
