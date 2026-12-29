/* ═════════════════════════════════════════════════════════════
   SKETCHBOOK DE ROBIN BLACKSTONE · funciones del sitio
   ─────────────────────────────────────────────────────────────
     1. Navegación sin recargar (para que la música no se corte)
     2. Filtros de la galería
     3. Pasador de imágenes de cada look
     4. Reproductor de música (una lista de canciones por tema)
     5. Temas (Medianoche / White Christmas) y nieve
   ═════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── 1. Navegación sin recargar ───────────────────────────────
     Al tocar un link interno, en vez de cargar una página nueva
     se reemplaza solo el contenido central (<main>).
     La cabecera, y con ella el reproductor, nunca se recarga. */

  function esLinkInterno(a, evento) {
    if (!a || !a.href) return false;
    if (a.target === '_blank' || a.hasAttribute('download')) return false;
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey || evento.button !== 0) return false;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return false;
    if (url.pathname === location.pathname && url.hash) return false; // ancla en la misma página
    return true;
  }

  function navegar(href, agregarAlHistorial) {
    document.body.classList.add('cargando');
    fetch(href)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var nuevo = doc.querySelector('main');
        if (!nuevo) throw new Error('sin main');
        document.querySelector('main').replaceWith(nuevo);
        document.title = doc.title;
        if (agregarAlHistorial) history.pushState({}, '', href);
        window.scrollTo(0, 0);
        iniciarPagina();
      })
      .catch(function () { location.href = href; }) // si algo falla, navegación normal
      .finally(function () { document.body.classList.remove('cargando'); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!esLinkInterno(a, e)) return;
    e.preventDefault();
    navegar(a.href, true);
  });
  window.addEventListener('popstate', function () { navegar(location.href, false); });


  /* ─── 2. Filtros de la galería ─────────────────────────────── */

  function iniciarFiltros() {
    var botones = document.querySelectorAll('main .filtro');
    botones.forEach(function (boton) {
      boton.addEventListener('click', function () {
        botones.forEach(function (b) { b.classList.remove('activo'); });
        boton.classList.add('activo');
        var elegida = boton.dataset.etiqueta;
        document.querySelectorAll('main .tarjeta').forEach(function (t) {
          var etiquetas = (t.dataset.etiquetas || '').split('|');
          t.hidden = !(elegida === 'todas' || etiquetas.indexOf(elegida) !== -1);
        });
      });
    });
  }


  /* ─── 3. Pasador de imágenes ───────────────────────────────── */

  var pasador = null; // el pasador de la página actual (si hay)

  function iniciarPasador() {
    pasador = null;
    var fotos = document.querySelectorAll('main .pista img');
    if (fotos.length < 2) return;
    var i = 0, ocupado = false;
    var contador = document.querySelector('main #actual');

    function ir(n, dir) {
      if (ocupado || n === i) return;
      ocupado = true;
      var vieja = fotos[i], nueva = fotos[n];
      nueva.style.transition = 'none';
      nueva.style.transform = 'translateX(' + (dir > 0 ? 100 : -100) + '%)';
      nueva.style.opacity = '0';
      void nueva.offsetWidth; // fija la posición inicial antes de animar
      nueva.style.transition = '';
      nueva.style.transform = 'translateX(0)';
      nueva.style.opacity = '1';
      vieja.style.transform = 'translateX(' + (dir > 0 ? -100 : 100) + '%)';
      vieja.style.opacity = '0';
      i = n;
      contador.textContent = i + 1;
      setTimeout(function () { ocupado = false; }, 650);
    }
    pasador = {
      siguiente: function () { ir((i + 1) % fotos.length, 1); },
      anterior:  function () { ir((i - 1 + fotos.length) % fotos.length, -1); }
    };

    document.querySelector('main #siguiente').addEventListener('click', pasador.siguiente);
    document.querySelector('main #anterior').addEventListener('click', pasador.anterior);

    var x0 = null, pista = document.querySelector('main .pista');
    pista.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    pista.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (dx < -40) pasador.siguiente();
      if (dx > 40) pasador.anterior();
      x0 = null;
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!pasador) return;
    if (e.key === 'ArrowRight') pasador.siguiente();
    if (e.key === 'ArrowLeft') pasador.anterior();
  });


  /* ─── Galería Blackstone: al tocar un cuadro aparece su cartela ─── */

  var cerrarCartela = null; // la función para cerrar, si estamos en la galería

  function iniciarCuadros() {
    cerrarCartela = null;
    var salon = document.querySelector('main #salon');
    if (!salon) return;
    var cuadros = salon.querySelectorAll('.cuadro');
    var guia = salon.querySelector('#cartela-guia');
    var copia = salon.querySelector('#cartela-obra');
    var elegido = null, espera = null;

    function mostrar(cuadro) {
      clearTimeout(espera);
      elegido = cuadro;
      cuadros.forEach(function (c) {
        c.classList.toggle('elegido', c === cuadro);
        c.classList.toggle('descorrido', c === cuadro);
        c.setAttribute('aria-expanded', c === cuadro);
      });
      salon.querySelectorAll('.cartela').forEach(function (t) {
        t.hidden = !cuadro || t.id !== cuadro.dataset.cartela;
      });
      guia.hidden = !!cuadro;
      salon.classList.toggle('abierta', !!cuadro);
      if (cuadro) {
        // en el celular la cartela tapa la pared: lleva una copia chica del cuadro
        copia.replaceChildren(cuadro.querySelector('.obra').cloneNode(true));
        salon.querySelector('#cartelas').scrollTop = 0;
      }
    }

    cuadros.forEach(function (c) {
      c.addEventListener('click', function () {
        if (c === elegido) { mostrar(null); return; }
        if (!c.querySelector('.cortina')) { mostrar(c); return; }
        // obra velada: primero se corre la cortina y después aparece la cartela
        mostrar(null);
        c.classList.add('descorrido');
        espera = setTimeout(function () { mostrar(c); }, 1700);
      });
    });
    cerrarCartela = function () {
      var antes = elegido;
      if (!antes) return;
      mostrar(null);
      antes.focus({ preventScroll: true });
    };
    salon.querySelector('#cartela-cerrar').addEventListener('click', cerrarCartela);
    salon.querySelector('#cartela-velo').addEventListener('click', cerrarCartela);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cerrarCartela) cerrarCartela();
  });


  function iniciarPagina() {
    iniciarCuadros();
    if (window.iniciarCortinas) window.iniciarCortinas(); // assets/js/cortinas.js
    iniciarFiltros();
    iniciarPasador();
  }
  iniciarPagina();


  /* ─── 4. Reproductor de música ───────────────────────────────
     Cada tema tiene su propia lista de canciones:
       _data/canciones.yml          → Medianoche
       _data/canciones_navidad.yml  → White Christmas
     Como la cabecera nunca se recarga, el audio sigue sonando
     al cambiar de página. */

  var SEGUNDOS_PARA_EMPEZAR = 15;
  var LISTAS = window.CANCIONES || {};
  var rep = document.getElementById('reproductor');

  var el = {
    titulo:  document.getElementById('rep-titulo'),
    barra:   document.getElementById('rep-barra'),
    relleno: document.getElementById('rep-relleno'),
    tiempo:  document.getElementById('rep-tiempo'),
    play:    document.getElementById('rep-play'),
    ant:     document.getElementById('rep-ant'),
    sig:     document.getElementById('rep-sig'),
    mute:    document.getElementById('rep-mute'),
    vol:     document.getElementById('rep-vol')
  };

  var audio = new Audio();
  audio.preload = 'metadata';

  var canciones = [], indice = 0;
  var pausadoPorUsuario = false, esperandoToque = false, errores = 0;
  var dejarDeEsperar = function () {};

  function temaActual() { return document.documentElement.dataset.tema || 'medianoche'; }
  function listaDe(tema) { return (LISTAS[tema] || []).filter(function (c) { return c && c.archivo; }); }

  function formato(s) {
    s = Math.max(0, Math.floor(s || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function guardar() {
    try {
      sessionStorage.setItem('rb-musica', JSON.stringify({
        tema: temaActual(), i: indice, t: audio.currentTime || 0,
        sonando: !audio.paused, pausado: pausadoPorUsuario
      }));
    } catch (e) {}
  }

  function mostrarVacio() {
    rep.classList.add('vacio');
    rep.classList.remove('sonando', 'espera');
    el.titulo.textContent = 'Todavía no hay canciones';
    el.titulo.title = '';
    el.relleno.style.width = '0%';
    el.tiempo.textContent = '';
  }

  function cargar(n, sonar, desde) {
    if (!canciones.length) { mostrarVacio(); return; }
    rep.classList.remove('vacio');
    indice = (n + canciones.length) % canciones.length;
    var c = canciones[indice];
    el.titulo.textContent = c.titulo || 'Sin título';
    el.titulo.title = el.titulo.textContent;
    el.relleno.style.width = '0%';
    el.tiempo.textContent = '0:00';
    audio.src = c.archivo;
    if (desde) {
      audio.addEventListener('loadedmetadata', function ir() {
        audio.removeEventListener('loadedmetadata', ir);
        audio.currentTime = Math.min(desde, (audio.duration || desde) - 1);
      });
    }
    if (sonar) reproducir();
    guardar();
  }

  function reproducir() {
    if (!canciones.length) return;
    pausadoPorUsuario = false;
    var p = audio.play();
    if (p && p.catch) p.catch(function (err) {
      // el navegador no deja sonar hasta que la persona toque la página
      if (err && err.name === 'NotAllowedError') esperarToque();
    });
  }

  function esperarToque() {
    if (esperandoToque) return;
    esperandoToque = true;
    rep.classList.add('espera');
    function alTocar(e) {
      if (e.target.closest && e.target.closest('#reproductor, .temas')) return; // esos botones ya hacen lo suyo
      dejarDeEsperar();
      if (!pausadoPorUsuario) reproducir();
    }
    document.addEventListener('pointerdown', alTocar, true);
    document.addEventListener('keydown', alTocar, true);
    dejarDeEsperar = function () {
      esperandoToque = false;
      rep.classList.remove('espera');
      document.removeEventListener('pointerdown', alTocar, true);
      document.removeEventListener('keydown', alTocar, true);
    };
  }

  // al cambiar de tema: cambia la lista; si estaba sonando, sigue sonando con la nueva
  function usarListaDelTema(seguirSonando) {
    audio.pause();
    canciones = listaDe(temaActual());
    errores = 0;
    cargar(0, seguirSonando);
  }

  // estado del audio → aspecto del reproductor
  audio.addEventListener('play', function () { rep.classList.add('sonando'); el.play.setAttribute('aria-label', 'Pausa'); });
  audio.addEventListener('playing', function () { errores = 0; dejarDeEsperar(); });
  audio.addEventListener('pause', function () { rep.classList.remove('sonando'); el.play.setAttribute('aria-label', 'Reproducir'); guardar(); });
  audio.addEventListener('ended', function () { cargar(indice + 1, true); });
  audio.addEventListener('error', function () {
    if (!audio.getAttribute('src')) return;
    // archivo que no existe o que no se puede leer: pasa a la siguiente
    errores++;
    if (errores >= canciones.length) { el.titulo.textContent = 'No se encontraron los archivos de música'; return; }
    cargar(indice + 1, true);
  });
  audio.addEventListener('timeupdate', function () {
    var d = audio.duration, t = audio.currentTime;
    el.relleno.style.width = d ? (t / d * 100) + '%' : '0%';
    el.tiempo.textContent = formato(t) + (d ? ' / ' + formato(d) : '');
  });
  audio.addEventListener('loadedmetadata', function () {
    el.tiempo.textContent = formato(audio.currentTime) + ' / ' + formato(audio.duration);
  });

  // botones
  el.play.addEventListener('click', function () {
    if (!canciones.length) return;
    dejarDeEsperar();
    if (audio.paused) reproducir();
    else { pausadoPorUsuario = true; audio.pause(); }
  });
  el.sig.addEventListener('click', function () { if (!canciones.length) return; dejarDeEsperar(); errores = 0; cargar(indice + 1, true); });
  el.ant.addEventListener('click', function () {
    if (!canciones.length) return;
    dejarDeEsperar(); errores = 0;
    // como en cualquier reproductor: si ya avanzó un poco, vuelve al principio de la misma
    if (audio.currentTime > 4) { audio.currentTime = 0; reproducir(); }
    else cargar(indice - 1, true);
  });
  // tocar el tallo para saltar a otra parte de la canción
  el.barra.addEventListener('click', function (e) {
    if (!audio.duration) return;
    var r = el.barra.getBoundingClientRect();
    audio.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * audio.duration;
  });

  // volumen: se recuerda en el navegador para la próxima visita
  var volumen = 0.8;
  try { var v = parseFloat(localStorage.getItem('rb-volumen')); if (v >= 0 && v <= 1) volumen = v; } catch (e) {}
  var silenciado = false;
  try { silenciado = localStorage.getItem('rb-silencio') === '1'; } catch (e) {}

  function aplicarVolumen() {
    audio.volume = volumen;
    audio.muted = silenciado || volumen === 0;
    el.vol.value = silenciado ? 0 : volumen;
    el.vol.style.setProperty('--nivel', (silenciado ? 0 : volumen * 100) + '%');
    rep.classList.toggle('silenciado', audio.muted);
    el.mute.setAttribute('aria-label', audio.muted ? 'Activar sonido' : 'Silenciar');
    try {
      localStorage.setItem('rb-volumen', volumen);
      localStorage.setItem('rb-silencio', silenciado ? '1' : '0');
    } catch (e) {}
  }
  el.vol.addEventListener('input', function () {
    volumen = parseFloat(el.vol.value);
    silenciado = false;
    aplicarVolumen();
  });
  el.mute.addEventListener('click', function () {
    if (silenciado || volumen === 0) {
      silenciado = false;
      if (volumen === 0) volumen = 0.5; // si estaba en cero, vuelve a un volumen medio
    } else {
      silenciado = true;
    }
    aplicarVolumen();
  });
  aplicarVolumen();

  setInterval(guardar, 3000);
  window.addEventListener('pagehide', guardar);

  // arranque: retoma canción y minuto si la persona recargó la página
  var guardado = {};
  try { guardado = JSON.parse(sessionStorage.getItem('rb-musica') || '{}'); } catch (e) {}
  if (guardado.tema !== temaActual()) guardado = {};
  canciones = listaDe(temaActual());
  pausadoPorUsuario = !!guardado.pausado;
  cargar((guardado.i >= 0 && guardado.i < canciones.length) ? guardado.i : 0, false, guardado.t);
  if (guardado.sonando && !pausadoPorUsuario) {
    reproducir();
  } else {
    setTimeout(function () {
      if (!pausadoPorUsuario && audio.paused) reproducir();
    }, SEGUNDOS_PARA_EMPEZAR * 1000);
  }


  /* ─── 5. Temas y nieve ─────────────────────────────────────── */

  var LUNA = document.querySelector('#luna').innerHTML;
  var COPO = document.querySelector('#copo').innerHTML;
  var botonTemas = document.getElementById('temas-boton');
  var menuTemas = document.getElementById('temas-menu');

  function aplicarTema(tema, guardarEleccion) {
    var anterior = temaActual();
    if (tema === 'medianoche') delete document.documentElement.dataset.tema;
    else document.documentElement.dataset.tema = tema;
    if (guardarEleccion) { try { localStorage.setItem('rb-tema', tema); } catch (e) {} }

    // adorno: luna en Medianoche, copo de nieve en White Christmas
    document.querySelector('#luna').innerHTML = tema === 'navidad' ? COPO : LUNA;
    if (tema === 'navidad') nieve.empezar(); else nieve.parar();

    menuTemas.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('activo', b.dataset.tema === tema);
    });
    if (anterior !== tema && guardarEleccion) usarListaDelTema(!audio.paused || esperandoToque);
  }

  botonTemas.addEventListener('click', function () {
    var abrir = menuTemas.hidden;
    menuTemas.hidden = !abrir;
    botonTemas.setAttribute('aria-expanded', abrir);
  });
  menuTemas.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tema]');
    if (!b) return;
    aplicarTema(b.dataset.tema, true);
    menuTemas.hidden = true;
    botonTemas.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('click', function (e) {
    if (!menuTemas.hidden && !e.target.closest('.temas')) {
      menuTemas.hidden = true;
      botonTemas.setAttribute('aria-expanded', 'false');
    }
  });

  // nieve que cae lentamente sobre toda la página
  var nieve = (function () {
    var lienzo = null, ctx, copos = [], animacion = null;
    var calma = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function medir() {
      var r = window.devicePixelRatio || 1;
      lienzo.width = innerWidth * r; lienzo.height = innerHeight * r;
      ctx.setTransform(r, 0, 0, r, 0, 0);
    }
    function nuevoCopo(arriba) {
      return {
        x: Math.random() * innerWidth,
        y: arriba ? -10 : Math.random() * innerHeight,
        r: 1 + Math.random() * 2.6,              // tamaño
        v: 0.25 + Math.random() * 0.55,          // velocidad de caída (lenta)
        fase: Math.random() * Math.PI * 2,       // vaivén de costado
        a: 0.55 + Math.random() * 0.4            // opacidad
      };
    }
    function cuadro() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.v; c.fase += 0.01;
        c.x += Math.sin(c.fase) * 0.35;
        if (c.y > innerHeight + 10) copos[i] = nuevoCopo(true);
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + c.a + ')';
        ctx.shadowColor = 'rgba(107,143,179,.55)'; // borde celeste para que se vea sobre el fondo claro
        ctx.shadowBlur = 3;
        ctx.fill();
      }
      animacion = requestAnimationFrame(cuadro);
    }
    return {
      empezar: function () {
        if (calma || animacion) return;
        if (!lienzo) {
          lienzo = document.createElement('canvas');
          lienzo.id = 'nieve';
          lienzo.setAttribute('aria-hidden', 'true');
          document.body.appendChild(lienzo);
          ctx = lienzo.getContext('2d');
          addEventListener('resize', medir);
        }
        lienzo.hidden = false;
        medir();
        var cantidad = Math.round(Math.min(140, innerWidth * innerHeight / 9000));
        copos = [];
        for (var i = 0; i < cantidad; i++) copos.push(nuevoCopo(false));
        cuadro();
      },
      parar: function () {
        if (animacion) cancelAnimationFrame(animacion);
        animacion = null;
        if (lienzo) lienzo.hidden = true;
      }
    };
  })();

  aplicarTema(temaActual(), false);
})();
