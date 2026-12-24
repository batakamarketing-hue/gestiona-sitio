/* Gestiona tu riqueza · lectura de Mi dinero (solo lectura, en tu navegador).
   Lee el archivo de progreso de Mi dinero desde este mismo navegador (localStorage)
   o desde el archivo .json que la persona sube. No envía nada a ningún servidor. */
(function(){
  var KEY = "gtr_mi_dinero_v2", datos = null, origen = "";
  function p2(n){ return (n < 10 ? "0" : "")+n; }
  function iso(d){ return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate()); }
  function mk(f){ return f.slice(0,7); }
  function num(x){ var v = parseFloat(x); return isFinite(v) && v > 0 ? v : 0; }
  function valido(d){ return d && typeof d === "object" && Array.isArray(d.movs) && d.movs.length >= 0; }
  function leerLocal(){ try{ var d = JSON.parse(localStorage.getItem(KEY)); return valido(d) ? d : null; }catch(e){ return null; } }
  function cargar(){ if(!datos){ datos = leerLocal(); if(datos) origen = "navegador"; } return datos; }

  function mesesAtras(n){ var h = new Date(), o = []; for(var i=0;i<n;i++){ var d = new Date(h.getFullYear(), h.getMonth()-i, 1); o.push(d.getFullYear()+"-"+p2(d.getMonth()+1)); } return o; }

  function resumen(){
    var d = cargar(); if(!d) return null;
    var cfg = d.cfg || {}, movs = d.movs.filter(function(m){ return m && typeof m.f === "string"; });
    function suma(filtro){ var s = 0; movs.forEach(function(m){ if(filtro(m)) s += num(m.m); }); return s; }
    function mes(k){
      var o = {ing:suma(function(m){ return m.t === "ingreso" && mk(m.f) === k; }), n:0};
      ["b","s","r","h"].forEach(function(c){ o[c] = suma(function(m){ return m.t === "gasto" && m.c === c && mk(m.f) === k; }); });
      o.gas = o.b+o.s+o.r+o.h;
      o.aportes = suma(function(m){ return m.t === "aporte" && mk(m.f) === k; });
      o.ap = {};
      ["f1","f2","inv"].forEach(function(c){ o.ap[c] = suma(function(m){ return m.t === "aporte" && m.c === c && mk(m.f) === k; }); });
      o.n = movs.filter(function(m){ return mk(m.f) === k; }).length;
      return o;
    }
    var hoyK = mk(iso(new Date())), act = mes(hoyK);
    var ult = mesesAtras(3).map(mes).filter(function(x){ return x.n > 0; });
    var prom = {ing:0,b:0,s:0,r:0,h:0,gas:0,meses:ult.length};
    ult.forEach(function(x){ ["ing","b","s","r","h","gas"].forEach(function(k){ prom[k] += x[k]/ult.length; }); });
    function saldo(c, ini){ return num(ini) + suma(function(m){ return m.t === "aporte" && m.c === c; }) - suma(function(m){ return m.t === "retiro" && m.c === c; }); }
    var sal = {f1:saldo("f1",cfg.ini1), f2:saldo("f2",cfg.ini2), inv:saldo("inv",cfg.iniInv)};
    var hace = new Date(); hace.setDate(hace.getDate()-28);
    var ritmo = suma(function(m){ return m.t === "aporte" && m.f >= iso(hace); })/4;
    return {alias:d.alias || "", origen:origen, cfg:cfg, mes:act, prom:prom, saldos:sal,
            aportado:sal.f1+sal.f2+sal.inv, ritmoSemanal:ritmo, hayMovs:movs.length > 0};
  }

  /* Pone arriba de la página un aviso con: traer mis datos / subir mi archivo. */
  function banner(opts){
    var host = document.getElementById(opts.id || "gtr-banner"); if(!host) return;
    if(!document.getElementById("gtr-css")){
      var st = document.createElement("style"); st.id = "gtr-css";
      st.textContent = ".gtr-b{background:var(--accent-soft,#F6E7BE);border-left:5px solid var(--accent,#C98A00);padding:12px 16px;margin:14px 0;font:.95rem/1.5 var(--sans,system-ui)}"+
        ".gtr-b b{font-weight:700}.gtr-b .gtr-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}"+
        ".gtr-b button,.gtr-b label.gtr-f{font:600 .9rem var(--sans,system-ui);border:2px solid var(--ink,#172B2A);background:transparent;color:var(--ink,#172B2A);padding:6px 12px;border-radius:4px;cursor:pointer}"+
        ".gtr-b input[type=file]{display:none}.gtr-b a{color:inherit;font-weight:600}";
      document.head.appendChild(st);
    }
    function pinta(msg){
      var r = resumen(), h = '<div class="gtr-b noprint" role="status">';
      if(r && r.hayMovs){
        h += '<b>Tus datos de Mi dinero están disponibles'+(r.alias ? ', '+esc(r.alias) : '')+'.</b> '+(opts.texto || "Puedes traerlos aquí con un clic. Solo se leen, no se cambian.");
        h += '<div class="gtr-a"><button type="button" id="gtr-usar">'+(opts.boton || "Traer mis datos")+'</button><span id="gtr-msg" aria-live="polite">'+(msg || "")+'</span></div>';
      } else {
        h += '<b>Aún no hay registros de Mi dinero en este navegador.</b> '+(opts.vacio || "Si ya llevas tu bitácora, súbela aquí. Si no, empieza en")+' <a href="cuadernillo-mi-dinero.html">Mi dinero</a>.';
        h += '<div class="gtr-a"><label class="gtr-f">Subir mi archivo de Mi dinero<input type="file" id="gtr-file" accept=".json,application/json"></label><span id="gtr-msg" aria-live="polite">'+(msg || "")+'</span></div>';
      }
      host.innerHTML = h+'</div>';
      var u = document.getElementById("gtr-usar"); if(u) u.addEventListener("click", function(){ opts.alUsar(resumen()); document.getElementById("gtr-msg").textContent = "Listo. Revisa los montos y ajusta lo que quieras."; });
      var f = document.getElementById("gtr-file"); if(f) f.addEventListener("change", function(){
        var file = f.files && f.files[0]; if(!file) return;
        if(file.size > 5*1024*1024){ pinta("Ese archivo es muy grande."); return; }
        var rd = new FileReader();
        rd.onload = function(){
          try{ var d = JSON.parse(rd.result); if(!valido(d) || d.tipo !== "mi-dinero") throw 0; datos = d; origen = "archivo"; pinta(); }
          catch(e){ pinta("Ese archivo no es de Mi dinero."); }
        };
        rd.readAsText(file);
      });
    }
    pinta();
  }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  window.GTR = {resumen:resumen, banner:banner};
})();
