/* Gestiona tu riqueza · diseño del gafete (página "Cómo funciona" y generador del Administrador).
   Dos diseños:
   - "personal" (pago en línea): fondo blanco, moneda con ropa verde, nombre en tira negra abajo.
   - "sencillo" (efectivo): azul petróleo mate, sin ilustración, nombre a mano en la tira negra.
   No guarda nada. Tamaño de impresión 9 x 12.5 cm (18em x 25em; 1em = 0.5 cm al imprimir). */
(function(){
  "use strict";
  var K = "#1b1f3b", SAL = "#f8a798";
  function ext(n, d, col){ var a = []; for(var i=1;i<=n;i++) a.push((-d*i).toFixed(3)+"em "+(d*i).toFixed(3)+"em 0 "+col); return a.join(","); }
  var CSS = ""
  + ".gf{position:relative;box-sizing:border-box;width:18em;height:25em;border-radius:.7em;overflow:hidden;text-align:center;font:500 1em/1.2 'DM Sans',system-ui,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}"
  + ".gf *{box-sizing:border-box}"
  + ".gf.personal{background:#fff;color:"+K+";box-shadow:inset 0 0 0 .07em #d9d9e2}.gf.sencillo{background:#2f4a6d;color:#fff6e8}"
  + ".gf .hoyo{position:absolute;top:.8em;left:50%;margin-left:-.7em;width:1.4em;height:1.4em;border-radius:50%;border:.1em dashed rgba(27,31,59,.4)}"
  + ".gf.sencillo .hoyo{border-color:rgba(255,255,255,.45)}"
  + ".gf .anton{font-family:'Anton','Archivo',Impact,sans-serif;font-weight:400}"
  + ".gf .t0{position:absolute;top:2.12em;left:0;right:0;font-size:1.05em;line-height:1;letter-spacing:.3em;padding-left:.3em;color:"+SAL+";text-shadow:.06em .06em 0 "+K+"}"
  + ".gf .t1{position:absolute;top:1.75em;left:0;right:0;font-size:1.95em;line-height:1;letter-spacing:.02em;color:"+SAL+";-webkit-text-stroke:.04em "+K+";paint-order:stroke fill;text-shadow:"+ext(9,.03,K)+"}"
  + ".gf .t2{position:absolute;top:9.1em;left:0;right:0;font:700 .66em/1 'DM Sans',sans-serif;letter-spacing:.08em;color:#4a4a5c;text-decoration:underline;text-decoration-thickness:.09em;text-underline-offset:.35em}"
  + ".gf .heroe{position:absolute;left:50%;top:8.2em;height:13.3em;width:auto;transform:translateX(-50%)}"
  + ".gf .tira{position:absolute;left:0;right:0;bottom:0;height:2.7em;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 1em/1.1 'DM Sans',sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:0 .8em}"
  + ".gf .tira.vacia{color:#8d8da3;font:600 .85em/1.1 'DM Sans',sans-serif;text-transform:none;letter-spacing:0}"
  + ".gf .tira small{display:block;font:600 .62em/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;color:#c9c9d8;margin-top:.15em;text-transform:none}"
  + ".gf .s0{position:absolute;top:7.6em;left:0;right:0;font-size:1.1em;letter-spacing:.38em;padding-left:.38em;color:"+SAL+"}"
  + ".gf .s1{position:absolute;top:3.8em;left:0;right:0;font-size:2.6em;line-height:1.02;text-shadow:"+ext(8,.03,"rgba(0,0,0,.22)")+"}"
  + ".gf .reg{position:absolute;top:16.4em;left:6.5em;right:6.5em;height:.18em;background:"+SAL+";border-radius:9em}"
  + ".gf .s2{position:absolute;top:11.4em;left:0;right:0;font-size:1.55em;letter-spacing:.2em;padding-left:.2em;color:"+SAL+"}";
  var puesto = false;
  function estilos(){
    if(puesto) return; puesto = true;
    var s = document.createElement("style"); s.setAttribute("data-gafete",""); s.textContent = CSS; document.head.appendChild(s);
  }
  function el(tag, cls, txt){ var e = document.createElement(tag); if(cls) e.className = cls; if(txt != null) e.textContent = txt; return e; }

  /* opts: {tipo:"personal"|"sencillo", nombre, codigo (opcional)}; base: ruta a la carpeta img/ */
  function crear(opts, base){
    estilos(); opts = opts || {}; base = base || "img/";
    var personal = opts.tipo === "personal";
    var g = el("div","gf "+(personal ? "personal" : "sencillo"));
    g.appendChild(el("div","hoyo"));
    var tira;
    if(personal){
      g.appendChild(el("div","t0 anton","SEMINARIO"));
      g.appendChild(el("div","t1 anton","Gestiona tu riqueza".toUpperCase()));
      g.appendChild(el("div","t2", "TUS FINANZAS TE LO AGRADECERÁN"));
      var im = el("img","heroe"); im.src = base+"moneda-verde-salto.webp"; im.alt = ""; g.appendChild(im);
      var n = String(opts.nombre || "Tu nombre").trim().slice(0,30) || "Tu nombre";
      tira = el("div","tira", n); tira.style.fontSize = (n.length <= 16 ? 1 : n.length <= 22 ? .85 : .7)+"em";
    } else {
      g.appendChild(el("div","s0 anton","SEMINARIO"));
      var h = el("div","s1 anton"); h.appendChild(document.createTextNode("GESTIONA")); h.appendChild(document.createElement("br")); h.appendChild(document.createTextNode("TU RIQUEZA")); g.appendChild(h);
      g.appendChild(el("div","reg"));
      g.appendChild(el("div","s2 anton","BIENVENIDO"));
      tira = el("div","tira vacia","Escribe aquí tu nombre");
    }
    if(opts.codigo){ var c = el("small","","Código: "+String(opts.codigo).toUpperCase()); tira.appendChild(c); tira.style.height = "3.3em"; }
    g.appendChild(tira);
    return g;
  }
  window.GTRGafete = {crear: crear, afirmaciones: [], frase: ""};
})();
