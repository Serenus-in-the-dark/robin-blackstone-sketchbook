/* ═════════════════════════════════════════════════════════════
   CORTINAS DE LAS OBRAS VELADAS
   ─────────────────────────────────────────────────────────────
   Dibuja la foto de la cortina sobre una malla que se deforma
   como tela: los pliegues se juntan al abrir, el ruedo llega más
   tarde que la parte de arriba y cerrada ondula apenas.
   Las ondas de arriba son una imagen aparte y fija (style.css).
   Si el navegador no puede (sin WebGL) o la persona pidió menos
   movimiento, queda la cortina simple de style.css.
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Para ajustar el movimiento ─── */
  var DURACION = 1.5;       // segundos que tarda en correrse la parte de arriba
  var ABIERTA = 0.13;       // cuánto ocupa cada paño ya abierto (1 = media obra)
  var BRISA = 0.007;        // ondulación con la cortina cerrada (0 = quieta)

  var FILAS = 28, COLUMNAS = 72, SOMBRA = 0.16;
  var FOTO = new URL('../img/cortina-panos.webp', document.currentScript.src).href;

  var VERTICES =
    'attribute vec2 pos; attribute vec2 uv; attribute vec2 luz; varying vec2 vUv; varying vec2 vLuz;' +
    'void main() { vUv = uv; vLuz = luz; gl_Position = vec4(pos, 0., 1.); }';
  var PIXELES =
    'precision mediump float; uniform sampler2D foto; varying vec2 vUv; varying vec2 vLuz;' +
    'void main() { gl_FragColor = vec4(texture2D(foto, vUv).rgb * vLuz.x * vLuz.y, vLuz.y); }';

  function suave(t) { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); }

  function crear(cortina, foto) {
    var cuadro = cortina.closest('.cuadro');
    var lienzo = document.createElement('canvas');
    var gl = lienzo.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return;

    function pieza(tipo, codigo) {
      var s = gl.createShader(tipo);
      gl.shaderSource(s, codigo); gl.compileShader(s);
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, pieza(gl.VERTEX_SHADER, VERTICES));
    gl.attachShader(prog, pieza(gl.FRAGMENT_SHADER, PIXELES));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, foto);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    // malla: dos paños; la última columna de cada uno es la sombra que cae sobre la obra
    var ancho = COLUMNAS + 2, porFila = ancho + 1;
    var datos = new Float32Array(2 * (FILAS + 1) * porFila * 6);
    var indices = [];
    for (var p = 0; p < 2; p++) for (var f = 0; f < FILAS; f++) for (var c = 0; c < ancho; c++) {
      if (c === COLUMNAS) continue; // corte entre la tela y su sombra
      var a = p * (FILAS + 1) * porFila + f * porFila + c, b = a + porFila;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
    ['pos', 'uv', 'luz'].forEach(function (nombre, n) {
      var lugar = gl.getAttribLocation(prog, nombre);
      gl.enableVertexAttribArray(lugar);
      gl.vertexAttribPointer(lugar, 2, gl.FLOAT, false, 24, n * 8);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    /* física: cada fila es un resorte que persigue al riel; más abajo, más floja */
    var borde = new Float32Array(FILAS + 1).fill(1), vel = new Float32Array(FILAS + 1);
    var abierta = false, desde = 1, hasta = 1, reloj = DURACION, tiempo = Math.random() * 20;

    function avanzar(dt) {
      reloj += dt; tiempo += dt;
      var riel = desde + (hasta - desde) * suave(reloj / DURACION);
      for (var f = 0; f <= FILAS; f++) {
        var y = f / FILAS, w = 26 - 20.5 * Math.pow(y, 0.7), z = abierta ? 0.95 - 0.5 * y : 1;
        var meta = riel + (abierta ? 0.035 * Math.sin(y * 2.6) * (1 - riel) : 0);
        vel[f] += (w * w * (meta - borde[f]) - 2 * z * w * vel[f]) * dt;
        borde[f] += vel[f] * dt;
      }
    }

    function dibujar() {
      var k = 0;
      for (var p = 0; p < 2; p++) for (var f = 0; f <= FILAS; f++) {
        var y = f / FILAS, w = borde[f], junta = Math.min(1, Math.max(0, 1 - w));
        // la tela se frunce hasta cierto punto; el resto se esconde tras el marco
        var escala = Math.max(w, 0.36 + 0.64 * Math.pow(Math.max(0, w), 1.6));
        for (var c = 0; c < porFila; c++) {
          var esSombra = c > COLUMNAS, s = Math.min(1, c / COLUMNAS);
          var fase = s * 40 + y * 1.6 + p * 1.3;
          var pliegue = junta * (0.35 + 0.65 * y);
          // x: 0 = borde del marco, 1 = centro de la obra
          var x = w - (1 - s) * escala + Math.sin(fase + tiempo * 0.9) * 0.012 * pliegue;
          var luz = 1 + Math.cos(fase + tiempo * 0.9) * 0.38 * pliegue - vel[f] * 0.10 * Math.sin(s * 19 + y * 3);
          var alfa = 1;
          if (esSombra) {
            luz = 0;
            alfa = c === COLUMNAS + 1 ? 0.6 * Math.min(1, junta * 4) : 0;
            if (c === COLUMNAS + 2) x += SOMBRA;
          }
          var X = p ? 2 - x : x; // en toda la obra: 0 a 2
          // brisa: la misma para los dos paños, así nunca se abre una rendija
          var onda = Math.sin(X * 5 - tiempo * 1.1 + y * 2) + 0.6 * Math.sin(X * 9 + tiempo * 0.7 - y * 3);
          var soplo = Math.pow(y, 1.4) * Math.sin(Math.min(2, Math.max(0, X)) * Math.PI / 2) * (1 - junta);
          X += onda * BRISA * 2 * soplo;
          if (!esSombra) luz += Math.cos(X * 5 - tiempo * 1.1 + y * 2) * 0.16 * soplo;
          datos[k++] = X - 1;
          datos[k++] = 1 - 2 * y;
          datos[k++] = p ? 1 - s / 2 : s / 2;
          datos[k++] = y;
          datos[k++] = luz;
          datos[k++] = alfa;
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }

    function medir() {
      var d = Math.min(2, window.devicePixelRatio || 1);
      var an = Math.round(cortina.clientWidth * d), al = Math.round(cortina.clientHeight * d);
      if (!an || !al || (lienzo.width === an && lienzo.height === al)) return;
      lienzo.width = an; lienzo.height = al;
      gl.viewport(0, 0, an, al);
    }

    var visible = false, pedido = 0, antes = 0;
    function cuadroAnimado(ahora) {
      pedido = 0;
      if (!cortina.isConnected) { terminar(); return; }
      var dt = Math.min(0.05, (ahora - antes) / 1000);
      var quieta = reloj > DURACION + 2.5;
      // en reposo alcanza con la mitad de los cuadros por segundo
      if (!quieta || ahora - antes > 30) {
        antes = ahora;
        for (var n = 0; n < 6; n++) avanzar(dt / 6);
        medir(); dibujar();
      }
      if (visible && !(quieta && abierta)) seguir();
    }
    function seguir() { if (!pedido) pedido = requestAnimationFrame(cuadroAnimado); }
    function despertar() { if (!pedido) { antes = performance.now(); seguir(); } }

    var vista = new IntersectionObserver(function (e) {
      visible = e[e.length - 1].isIntersecting;
      if (visible) despertar();
      else if (!cortina.isConnected) terminar();
    });
    var clase = new MutationObserver(function () {
      var ahora = cuadro.classList.contains('descorrido');
      if (ahora === abierta) return;
      abierta = ahora; desde = borde[0]; hasta = ahora ? ABIERTA : 1; reloj = 0;
      despertar();
    });
    var medida = new ResizeObserver(function () { if (cortina.isConnected) { medir(); dibujar(); } });

    function terminar() {
      cancelAnimationFrame(pedido);
      vista.disconnect(); clase.disconnect(); medida.disconnect();
      var fin = gl.getExtension('WEBGL_lose_context');
      if (fin) fin.loseContext();
    }
    lienzo.addEventListener('webglcontextlost', function () {
      cortina.classList.remove('tela'); lienzo.remove(); // vuelve la cortina simple
      cancelAnimationFrame(pedido);
      vista.disconnect(); clase.disconnect(); medida.disconnect();
    });

    cortina.prepend(lienzo);
    cortina.classList.add('tela');
    medir(); dibujar();
    vista.observe(cortina); medida.observe(cortina);
    clase.observe(cuadro, { attributes: true, attributeFilter: ['class'] });
  }

  window.iniciarCortinas = function () {
    var cortinas = document.querySelectorAll('main .cuadro .cortina');
    if (!cortinas.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var img = new Image();
    img.onload = function () {
      // WebGL pide medidas potencia de 2 para suavizar la foto al achicarla
      var foto = document.createElement('canvas');
      foto.width = foto.height = 1024;
      foto.getContext('2d').drawImage(img, 0, 0, 1024, 1024);
      cortinas.forEach(function (c) { if (c.isConnected) crear(c, foto); });
    };
    img.src = FOTO;
  };
})();
