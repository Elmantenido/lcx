/* Peticiones y métricas del catálogo libroscristianosx.github.io
   Pega este código en Extensiones > Apps Script de tu hoja de Google y publícalo como aplicación web.
   No guarda datos personales: ni IP, ni nombre, ni correo. Solo el libro pedido o visto, el tipo de
   dispositivo, la zona horaria del navegador (para saber el país aproximado) y números al azar
   que identifican una visita. */

var PETICIONES = 'Peticiones';
var METRICAS = 'Metricas';
var ZONA = 'America/Costa_Rica';
var MAX_FILAS = 250000; // al pasar de aquí se borran las métricas más viejas

function hoja_(nombre, cabecera) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var h = ss.getSheetByName(nombre);
  if (!h) {
    h = ss.insertSheet(nombre);
    h.appendRow(cabecera);
    h.setFrozenRows(1);
  }
  return h;
}
function hojaPeticiones_() { return hoja_(PETICIONES, ['fecha', 'titulo', 'tn', 'busqueda', 'dispositivo']); }
function hojaMetricas_() {
  return hoja_(METRICAS, ['fecha', 'tipo', 'ruta', 'sesion', 'visitante', 'dispositivo', 'zona', 'idioma', 'origen', 'segundos']);
}

function norm_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function limpio_(s, n) {
  s = String(s || '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  return /^[=+\-@]/.test(s) ? "'" + s : s; // evita fórmulas en la hoja
}
function id_(s) { return String(s || '').replace(/[^\w-]/g, '').slice(0, 24); }
function json_(o) {
  return ContentService.createTextOutput(typeof o === 'string' ? o : JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) {}
  return d.k === 'm' ? metrica_(d) : peticion_(d);
}

/* ---------- Peticiones ---------- */
function peticion_(d) {
  var t = limpio_(d.t, 120);
  var tn = norm_(t).slice(0, 120);
  if (d.web || tn.length < 3 || /https?:\/\/|www\./i.test(t)) return json_({ ok: true });
  var cache = CacheService.getScriptCache();
  var k = 'p_' + id_(d.v);
  var c = Number(cache.get(k) || 0);
  var g = Number(cache.get('p_global') || 0);
  if (c >= 8 || g >= 60) return json_({ ok: false, message: 'Ya recibimos varios pedidos. Intenta de nuevo más tarde.' });
  cache.put(k, String(c + 1), 3600);
  cache.put('p_global', String(g + 1), 60);
  var h = hojaPeticiones_();
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    h.appendRow([new Date().toISOString(), t, tn, limpio_(d.q, 120), d.d === 'mobile' ? 'mobile' : 'desktop']);
  } finally { lock.releaseLock(); }
  cache.remove('lista');
  var otros = 0;
  var tns = h.getRange(2, 3, Math.max(1, h.getLastRow() - 1), 1).getValues();
  for (var i = 0; i < tns.length; i++) if (tns[i][0] === tn) otros++;
  return json_({ ok: true, otros: Math.max(0, otros - 1) });
}

function lista_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('lista');
  if (hit) return json_(hit);
  var h = hojaPeticiones_();
  var n = h.getLastRow() - 1;
  var filas = n > 0 ? h.getRange(2, 1, n, 5).getValues() : [];
  var out = JSON.stringify({ ok: true, filas: filas.slice(-3000).map(function (r) {
    var f = r[0] instanceof Date ? r[0].toISOString() : String(r[0]);
    return [f, String(r[1]).replace(/^'/, ''), String(r[2]), String(r[3]).replace(/^'/, ''), String(r[4])];
  }) });
  if (out.length < 90000) cache.put('lista', out, 60);
  return json_(out);
}

/* ---------- Métricas ---------- */
var TIPOS = { v: 1, d: 1, t: 1, w: 1, f: 1 }; // vista, descarga, telegram, whatsapp, fin de visita

function metrica_(d) {
  var tipo = String(d.e || '');
  var s = id_(d.s);
  if (!TIPOS[tipo] || !s) return json_({ ok: true });
  var cache = CacheService.getScriptCache();
  var k = 'm_' + s;
  var c = Number(cache.get(k) || 0);
  if (c >= 200) return json_({ ok: true });
  cache.put(k, String(c + 1), 3600);
  var h = hojaMetricas_();
  h.appendRow([
    new Date().toISOString(), tipo, limpio_(d.p, 120), s, id_(d.u),
    d.dv === 'mobile' ? 'mobile' : 'desktop', limpio_(d.z, 40), limpio_(d.l, 10),
    limpio_(d.r, 60), tipo === 'f' ? Math.max(0, Math.min(14400, Math.round(Number(d.x) || 0))) : ''
  ]);
  if (Math.random() < 0.002) recortar_(h);
  return json_({ ok: true });
}

function recortar_(h) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    var n = h.getLastRow() - 1;
    if (n > MAX_FILAS) h.deleteRows(2, n - MAX_FILAS + 20000);
  } finally { lock.releaseLock(); }
}

function dia_(f) { return Utilities.formatDate(f, ZONA, 'yyyy-MM-dd'); }
function top_(o, n) {
  return Object.keys(o).map(function (k) { return [k, o[k]]; })
    .sort(function (a, b) { return b[1] - a[1]; }).slice(0, n);
}
function suma_(o, k, n) { o[k] = (o[k] || 0) + (n || 1); }

function resumen_(dias) {
  dias = Math.max(1, Math.min(400, Math.round(Number(dias) || 30)));
  var cache = CacheService.getScriptCache();
  var ck = 'res_' + dias;
  var hit = cache.get(ck);
  if (hit) return json_(hit);
  var h = hojaMetricas_();
  var n = h.getLastRow() - 1;
  var filas = n > 0 ? h.getRange(2, 1, n, 10).getValues() : [];
  var desde = new Date(Date.now() - dias * 864e5);
  var hoy = dia_(new Date());
  var r = { ok: true, dias: dias, vistas: 0, hoy: 0, movil: 0, tot: { d: 0, t: 0, w: 0 } };
  var ses = {}, vis = {}, dur = {}, serie = {}, pag = {}, zon = {}, idi = {}, ori = {}, lib = {};
  for (var i = filas.length - 1; i >= 0; i--) {
    var f = filas[i], fecha = f[0] instanceof Date ? f[0] : new Date(f[0]);
    if (fecha < desde) break; // las filas están en orden de llegada
    var tipo = f[1], ruta = String(f[2]).replace(/^'/, ''), s = f[3];
    var dd = dia_(fecha);
    var sd = serie[dd] || (serie[dd] = { v: 0, s: 0, d: 0 });
    if (tipo === 'v') {
      r.vistas++; sd.v++; if (dd === hoy) r.hoy++;
      if (!ses[s]) sd.s++;
      ses[s] = f; // al recorrer hacia atrás, queda la primera página de la visita
      if (f[4]) vis[f[4]] = 1;
      suma_(pag, ruta || '(inicio)');
      if (ruta && ruta.indexOf('/') < 0) { var b = lib[ruta] || (lib[ruta] = { v: 0, d: 0, t: 0, w: 0 }); b.v++; }
    } else if (tipo === 'f') {
      dur[s] = Math.max(dur[s] || 0, Number(f[9]) || 0);
    } else {
      r.tot[tipo]++; if (tipo === 'd') sd.d++;
      var key = ruta || '(sin libro)';
      var x = lib[key] || (lib[key] = { v: 0, d: 0, t: 0, w: 0 });
      x[tipo]++;
    }
  }
  Object.keys(ses).forEach(function (k) {
    var f = ses[k];
    if (f[5] === 'mobile') r.movil++;
    suma_(zon, String(f[6]).replace(/^'/, '') || '?');
    suma_(idi, String(f[7]).replace(/^'/, '').slice(0, 2) || '?');
    suma_(ori, String(f[8]).replace(/^'/, '') || 'directo');
  });
  var nses = Object.keys(ses).length, ds = Object.keys(dur), tdur = 0;
  for (var j = 0; j < ds.length; j++) tdur += dur[ds[j]];
  r.sesiones = nses;
  r.visitantes = Object.keys(vis).length;
  r.duracion = ds.length ? Math.round(tdur / ds.length) : 0;
  r.serie = serie;
  r.paginas = top_(pag, 30);
  r.zonas = top_(zon, 40);
  r.idiomas = top_(idi, 10);
  r.origenes = top_(ori, 15);
  var libros = {};
  Object.keys(lib).forEach(function (k) { var b = lib[k]; if (b.d || b.t || b.w || b.v >= 2) libros[k] = [b.v, b.d, b.t, b.w]; });
  r.libros = libros;
  var out = JSON.stringify(r);
  if (out.length < 95000) cache.put(ck, out, 120);
  return json_(out);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  return p.m === 'metricas' ? resumen_(p.dias) : lista_();
}
