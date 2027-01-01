/* ¿Estafa o no? — local rule-based analyzer. No network, no storage.
   Works in browser (window.ScamAnalyzer) and Node (module.exports) for tests. */
(function (root) {
  "use strict";
  var SHORTENERS = ["bit.ly","tinyurl.com","t.co","goo.gl","ow.ly","is.gd","cutt.ly","rebrand.ly","shorturl.at","rb.gy","s.id","acortar.link"];
  var RISKY_TLD = [".top",".xyz",".click",".zip",".mov",".support",".online",".site",".fun",".icu",".buzz",".work",".live",".info",".cc",".su",".ru"];
  var BRANDS = [
    {name:"Correos", words:["correos"], official:["correos.es","correos.com"]},
    {name:"DGT", words:["dgt","direccion general de trafico","dirección general de tráfico"], official:["dgt.es","sede.dgt.gob.es"]},
    {name:"Hacienda / AEAT", words:["hacienda","aeat","agencia tributaria"], official:["agenciatributaria.gob.es","sede.agenciatributaria.gob.es"]},
    {name:"Seguridad Social", words:["seguridad social","tgss"], official:["seg-social.es","sede.seg-social.gob.es"]},
    {name:"CaixaBank", words:["caixabank","la caixa"], official:["caixabank.es","caixabank.com"]},
    {name:"BBVA", words:["bbva"], official:["bbva.es","bbva.com"]},
    {name:"Santander", words:["santander"], official:["bancosantander.es","santander.com"]},
    {name:"Sabadell", words:["sabadell"], official:["bancsabadell.com"]},
    {name:"ING", words:["ing direct","ing españa","ing espana"], official:["ing.es"]},
    {name:"Bizum", words:["bizum"], official:["bizum.es"]},
    {name:"Amazon", words:["amazon"], official:["amazon.es","amazon.com"]},
    {name:"Netflix", words:["netflix"], official:["netflix.com"]},
    {name:"Endesa", words:["endesa"], official:["endesa.com"]},
    {name:"Movistar", words:["movistar"], official:["movistar.es"]},
    {name:"WhatsApp / Meta", words:["whatsapp"], official:["whatsapp.com"]}
  ];
  function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  function extractUrls(text){
    var m = (text||"").match(/((https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s]*)?)/gi) || [];
    return m.filter(function(u){return /\.[a-z]{2,}/i.test(u) && !/^\d+\.\d+$/.test(u);});
  }
  function hostOf(u){
    var h = u.replace(/^https?:\/\//i,"").split("/")[0].split("?")[0].split(":")[0].toLowerCase();
    return h.replace(/^www\./,"");
  }
  function analyze(input){
    input = input || {};
    var text = input.text || "", sender = input.sender || "";
    var t = norm(text), s = norm(sender);
    var signals = [];
    function add(id, points, label){ signals.push({id:id, points:points, label:label}); }
    var urls = extractUrls(text);
    var hosts = urls.map(hostOf);

    if (urls.length) add("has_link", 12, "link");
    hosts.forEach(function(h){
      if (SHORTENERS.indexOf(h) >= 0) add("shortener", 22, "shortener:"+h);
      RISKY_TLD.forEach(function(tld){ if (h.endsWith(tld)) add("risky_tld", 14, "tld:"+h); });
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h)) add("ip_link", 26, "ip:"+h);
      if ((h.match(/-/g)||[]).length >= 3) add("many_hyphens", 10, "hyphens:"+h);
      if (/xn--/.test(h)) add("punycode", 22, "punycode:"+h);
    });
    // Brand impersonation: brand mentioned but link is not official
    BRANDS.forEach(function(b){
      var mentioned = b.words.some(function(w){ return t.indexOf(norm(w)) >= 0 || s.indexOf(norm(w)) >= 0; });
      if (!mentioned) return;
      var officialLink = hosts.some(function(h){ return b.official.some(function(o){ return h===o || h.endsWith("."+o); }); });
      var lookalike = hosts.some(function(h){ return b.words.some(function(w){ return h.indexOf(norm(w).replace(/[^a-z0-9]/g,"")) >= 0; }) && !officialLink; });
      if (lookalike) add("lookalike_domain", 34, "lookalike:"+b.name);
      else if (hosts.length && !officialLink) add("brand_unofficial_link", 24, "unofficial:"+b.name);
      else if (!hosts.length && (input.channel==="sms" || input.channel==="whatsapp")) add("brand_via_message", 6, "brandmsg:"+b.name);
    });
    var RULES = [
      ["urgency", 14, /(urgente|inmediatamente|ahora mismo|ultimas horas|ultimo aviso|hoy mismo|en 24 ?h|en 48 ?h|expira|caduca|vence hoy|immediat|urgent|act now|last chance)/],
      ["threat", 16, /(cuenta (sera|será|quedara) bloqueada|bloquearemos|suspension|multa|embargo|denuncia|recargo|penalizacion|perdera|perderas|account (will be )?blocked|legal action)/],
      ["asks_code", 30, /(codigo de verificacion|codigo sms|clave de un solo uso|otp|contrasena|pin\b|claves de acceso|verification code|password)/],
      ["asks_payment", 22, /(paga|pagar|abona|ingresa|transferencia|bizum|tarjeta de regalo|gift card|cripto|bitcoin|usdt|pay now|payment of)/],
      ["small_fee", 18, /([0-9]+[.,][0-9]{2} ?(€|eur)|gastos de (envio|aduana|gestion)|tasa de entrega|customs fee|delivery fee)/],
      ["prize", 20, /(has ganado|premio|sorteo|iphone gratis|regalo exclusivo|reclama tu|you won|prize|winner)/],
      ["personal_data", 18, /(dni|nie\b|numero de tarjeta|cvv|iban|fecha de nacimiento|datos bancarios|actualiza tus datos|verifica tu identidad|verify your identity)/],
      ["family_impersonation", 26, /(mama,? soy yo|papa,? soy yo|hola mama|hola papa|se me (ha )?roto el movil|este es mi (nuevo )?numero|hi mum|hi mom)/],
      ["investment", 22, /(inversion garantizada|beneficio garantizado|duplica tu dinero|rentabilidad asegurada|trading|senales de inversion|guaranteed profit)/],
      ["job_task", 18, /(trabajo desde casa|gana [0-9]+ ?€ al dia|tareas sencillas|dar like|me gusta y gana|earn .* per day)/],
      ["refund_bait", 16, /(devolucion pendiente|reembolso|te devolvemos|refund pending|claim your refund)/],
      ["secrecy", 14, /(no se lo digas a nadie|no llames|no vayas a la oficina|solo por este enlace|keep it secret)/],
      ["generic_greeting", 6, /(estimado cliente|apreciado usuario|dear customer|benvolgut client)/]
    ];
    RULES.forEach(function(r){ if (r[2].test(t)) add(r[0], r[1], r[0]); });
    if (/\+(?!34\b)\d{1,3}[\s-]?\d{6,}/.test(sender) && input.channel !== "email") add("foreign_sender", 10, "foreign_sender");
    if (input.clicked) add("clicked", 8, "clicked");
    if (input.enteredData) add("entered_data", 20, "entered_data");
    if (input.paid) add("paid", 20, "paid");

    // Dedupe by id keeping max points, cap total 0..100
    var byId = {};
    signals.forEach(function(x){ if (!byId[x.id] || x.points > byId[x.id].points) byId[x.id] = x; });
    var list = Object.keys(byId).map(function(k){ return byId[k]; }).sort(function(a,b){return b.points-a.points;});
    var score = Math.min(100, list.reduce(function(a,x){return a+x.points;},0));
    var level = score >= 55 ? "high" : score >= 28 ? "medium" : score >= 10 ? "low" : "minimal";
    return { score: score, level: level, signals: list, urls: urls, hosts: hosts };
  }
  var api = { analyze: analyze, extractUrls: extractUrls, hostOf: hostOf, BRANDS: BRANDS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ScamAnalyzer = api;
})(typeof window !== "undefined" ? window : globalThis);
