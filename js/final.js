// Gran final 2027: caja 3D que se abre, número que gira, red luminosa, luces y fuegos.
(function(){
  var seccion = document.getElementById('final');
  if(!seccion) return;
  var escena = seccion.querySelector('.escena');
  var parametros = new URLSearchParams(location.search);
  var fijo = parametros.has('escena') ? +parametros.get('escena') : null; // para revisar un segundo exacto
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function estatico(){ seccion.classList.add('estatico'); }
  if(quieto || !window.IntersectionObserver || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return estatico();

  var CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';
  var cargando = false, lista = null, visible = false;

  new IntersectionObserver(function(v){
    if(v[v.length-1].isIntersecting && !cargando){ cargando = true; cargar(); }
  }, { rootMargin: '1800px' }).observe(seccion);
  new IntersectionObserver(function(v){
    var e = v[v.length-1];
    if(e.intersectionRatio >= .4) visible = true; else if(!e.isIntersecting) visible = false;
    if(visible && lista) lista();
  }, { threshold: [0, .4] }).observe(escena);

  function cargar(){
    var plazo = setTimeout(function(){ if(!lista) estatico(); }, 15000);
    Promise.all([
      import(CDN + 'build/three.module.js'),
      import(CDN + 'examples/jsm/loaders/FontLoader.js'),
      import(CDN + 'examples/jsm/geometries/TextGeometry.js'),
      import(CDN + 'examples/jsm/environments/RoomEnvironment.js')
    ]).then(function(m){
      return new Promise(function(si, no){
        new m[1].FontLoader().load(CDN + 'examples/fonts/gentilis_bold.typeface.json', function(f){ si([m[0], f, m[2].TextGeometry, m[3].RoomEnvironment]); }, undefined, no);
      });
    }).then(function(r){
      clearTimeout(plazo);
      if(seccion.classList.contains('estatico')) return;
      armar(r[0], r[1], r[2], r[3]);
    }).catch(function(e){ console.warn('final 3D', e); clearTimeout(plazo); estatico(); });
  }

  function armar(THREE, fuente, TextGeometry, Sala){
    var lienzo3d = escena.querySelector('.tres'), atras = escena.querySelector('.atras'), delante = escena.querySelector('.delante');
    var r = new THREE.WebGLRenderer({ canvas: lienzo3d, antialias: true, alpha: true });
    var ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    r.setPixelRatio(ratio);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    var mundo = new THREE.Scene();
    mundo.environment = new THREE.PMREMGenerator(r).fromScene(new Sala(), .04).texture;
    // el plano z=0 mide 9 x 16 unidades, igual que la escena
    var camara = new THREE.PerspectiveCamera(30, 9/16, .1, 100);
    camara.position.z = 8 / Math.tan(THREE.MathUtils.degToRad(15));

    var cielo = new THREE.HemisphereLight(0x8fb4ff, 0x0a1230, .5);
    var sol = new THREE.DirectionalLight(0xfff0d0, 1.1); sol.position.set(-4, 6, 8);
    var boca = new THREE.PointLight(0xffc35a, 0, 14, 1.4);
    var viajera = new THREE.PointLight(0xfff2cc, 0, 18, 1.3);
    mundo.add(cielo, sol, boca, viajera);

    var oro = new THREE.MeshStandardMaterial({ color: 0xffc557, metalness: 1, roughness: .24, emissive: 0x6b3f00, emissiveIntensity: .35 });
    var canto = new THREE.MeshStandardMaterial({ color: 0xd89a2b, metalness: 1, roughness: .32, emissive: 0x4a2a00, emissiveIntensity: .4 });
    var azul = new THREE.MeshStandardMaterial({ color: 0x0b2f7d, metalness: .35, roughness: .5 });
    var forro = new THREE.MeshStandardMaterial({ color: 0xe8b552, metalness: .85, roughness: .4, emissive: 0xc07a12, emissiveIntensity: 0, side: THREE.DoubleSide });
    var saten = new THREE.MeshStandardMaterial({ color: 0x1148b8, metalness: .65, roughness: .28, side: THREE.DoubleSide, emissive: 0x04123a });

    /* ---- número 2027 ---- */
    var geo = new TextGeometry('2027', { font: fuente, size: 3, height: .8, curveSegments: 10, bevelEnabled: true, bevelThickness: .1, bevelSize: .055, bevelSegments: 4 });
    geo.computeBoundingBox(); geo.center();
    var escala = 7.5 / (geo.boundingBox.max.x - geo.boundingBox.min.x);
    var numero = new THREE.Group();
    numero.add(new THREE.Mesh(geo, [oro, canto]));
    var filo = new THREE.LineBasicMaterial({ color: 0xffefb8, transparent: true, opacity: .5, blending: THREE.AdditiveBlending });
    numero.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 40), filo));
    mundo.add(numero);

    /* ---- caja ---- */
    var caja = new THREE.Group(); caja.position.set(0, -2.65, 0); caja.rotation.set(.2, .3, 0); caja.scale.setScalar(.9); mundo.add(caja);
    var AN = 3.9, AL = 2.1, FO = 2.7;
    function pieza(w, h, d, mat, x, y, z, padre){ var p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); p.position.set(x, y, z); (padre || caja).add(p); return p; }
    pieza(AN, AL, .08, azul, 0, 0, FO/2); pieza(AN, AL, .08, azul, 0, 0, -FO/2);
    pieza(.08, AL, FO, azul, -AN/2, 0, 0); pieza(.08, AL, FO, azul, AN/2, 0, 0);
    pieza(AN, .08, FO, azul, 0, -AL/2, 0);
    var borde = new THREE.MeshStandardMaterial({ color: 0xffcf6a, metalness: 1, roughness: .25, emissive: 0xffa21f, emissiveIntensity: 0 });
    [-1, 1].forEach(function(a){
      [-1, 1].forEach(function(b){
        pieza(.1, AL + .1, .1, borde, a*AN/2, 0, b*FO/2);
      });
      pieza(AN, .09, .09, borde, 0, a*AL/2, FO/2); pieza(AN, .09, .09, borde, 0, a*AL/2, -FO/2);
      pieza(.09, .09, FO, borde, -AN/2, a*AL/2, 0); pieza(.09, .09, FO, borde, AN/2, a*AL/2, 0);
    });
    var fondoLuz = new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, opacity: 0 });
    var luzDentro = new THREE.Mesh(new THREE.PlaneGeometry(AN - .15, FO - .15), fondoLuz);
    luzDentro.rotation.x = -Math.PI/2; luzDentro.position.y = AL/2 - .12; caja.add(luzDentro);
    // tapa en dos hojas, con bisagra a cada lado
    var hojas = [-1, 1].map(function(lado){
      var bisagra = new THREE.Group(); bisagra.position.set(lado*AN/2, AL/2 + .06, 0); caja.add(bisagra);
      var x = -lado*AN/4;
      pieza(AN/2, .1, FO + .1, azul, x, 0, 0, bisagra);
      var f = new THREE.Mesh(new THREE.PlaneGeometry(AN/2 - .1, FO - .05), forro); f.rotation.x = Math.PI/2; f.position.set(x, -.056, 0); bisagra.add(f);
      pieza(AN/2, .12, .07, borde, x, 0, FO/2 + .05, bisagra); pieza(AN/2, .12, .07, borde, x, 0, -FO/2 - .05, bisagra);
      pieza(.07, .12, FO + .17, borde, -lado*AN/2, 0, 0, bisagra);
      pieza(AN/2, .03, .42, saten, x, .065, 0, bisagra);
      return { g: bisagra, lado: lado };
    });
    // cintas de satén
    function cinta(puntos, fase){
      var curva = new THREE.CatmullRomCurve3(puntos.map(function(p){ return new THREE.Vector3(p[0], p[1], p[2]); }));
      var N = 48, g = new THREE.PlaneGeometry(1, 1, N, 1), pos = g.attributes.position, base = [];
      for(var i = 0; i <= N; i++){
        var u = i/N, c = curva.getPoint(u), t = curva.getTangent(u);
        var lado = new THREE.Vector3(-t.y, t.x, .55).normalize().multiplyScalar(.29 + .05*Math.sin(u*7));
        base.push([c.clone().add(lado), c.clone().sub(lado)]);
      }
      var m = new THREE.Mesh(g, saten); caja.add(m);
      return function(t){
        for(var i = 0; i <= N; i++){
          var dy = Math.sin(t*1.3 + i*.22 + fase) * .09 * (i/N);
          pos.setXYZ(i, base[i][0].x, base[i][0].y + dy, base[i][0].z);
          pos.setXYZ(i + N + 1, base[i][1].x, base[i][1].y + dy, base[i][1].z);
        }
        pos.needsUpdate = true; g.computeVertexNormals();
      };
    }
    var cintas = [
      cinta([[-.9,1.1,1.45],[-1.7,.95,1.7],[-2.1,.1,1.75],[-2.45,-.85,1.9],[-3.1,-1.05,2],[-3.9,-.8,1.5]], 0),
      cinta([[.95,1.1,1.45],[1.75,.9,1.75],[2.05,-.1,1.7],[2.5,-.95,1.9],[3.3,-.8,1.8],[4.1,-1.15,1.3]], 2)
    ];

    /* ---- capas 2D: red, partículas, luces y fuegos ---- */
    var ca = atras.getContext('2d'), cd = delante.getContext('2d'), W = 0, H = 0;
    function medir(){
      var w = escena.clientWidth, h = escena.clientHeight;
      r.setSize(w, h, false);
      W = w; H = h;
      [atras, delante].forEach(function(c){ c.width = w*ratio; c.height = h*ratio; c.getContext('2d').setTransform(ratio,0,0,ratio,0,0); });
    }
    function punto(color){
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var x = c.getContext('2d'), g = x.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,'rgba(255,255,240,1)'); g.addColorStop(.18,color + ',.95)'); g.addColorStop(.5,color + ',.25)'); g.addColorStop(1,color + ',0)');
      x.fillStyle = g; x.fillRect(0,0,64,64); return c;
    }
    var chispa = punto('rgba(255,196,80'), champan = punto('rgba(255,232,190');
    function brillo(c, img, x, y, tam, a){ if(a <= .01) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, x - tam/2, y - tam/2, tam, tam); c.globalAlpha = 1; }
    function azar(a, b){ return a + Math.random()*(b - a); }
    var clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
    var tramo = function(t, a, b){ return clamp((t - a)/(b - a)); };
    var suave = function(p){ return p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3)/2; };

    // red: nodos en anillos alrededor del número
    var nodos = [[.5,.585]];
    [[.04,.34],[.12,.26],[.27,.215],[.42,.235],[.58,.235],[.73,.215],[.89,.255],[.96,.34],[.9,.44],[.79,.5],[.66,.545],[.34,.545],[.21,.5],[.1,.43],
     [.2,.36],[.35,.47],[.65,.47],[.8,.36],[.43,.55],[.57,.55],[.29,.28],[.71,.28],[.5,.46]].forEach(function(p){ nodos.push(p); });
    var lazos = [];
    nodos.forEach(function(a, i){
      nodos.map(function(b, j){ return [Math.hypot(a[0]-b[0], (a[1]-b[1])*1.78), j]; })
        .sort(function(x, y){ return x[0]-y[0]; }).slice(1, 4)
        .forEach(function(v){ var j = v[1]; if(!lazos.some(function(l){ return (l.a===j && l.b===i) || (l.a===i && l.b===j); })) lazos.push({ a:i, b:j, fase:azar(0,9), vel:azar(.22,.5) }); });
    });
    var polvo = []; for(var i = 0; i < 260; i++) polvo.push({ f:Math.random(), v:azar(.09,.24), x:azar(-1,1), o:azar(0,7), s:azar(3,11) });
    var luces = [[.02,.64],[.07,.69],[.13,.66],[.04,.745],[.17,.72],[.08,.8],[.21,.765],[.03,.84],[.145,.775],[.98,.63],[.93,.68],[.89,.64],[.96,.73],[.85,.715],[.92,.78],[.79,.755],[.99,.82],[.87,.755],
      [.06,.53],[.95,.56],[.11,.58],[.9,.52]].map(function(p, i){ return { x:p[0], y:p[1], t:azar(2,6), o:azar(0,6), s:azar(14,34), orden:i }; });
    var fuegos = [], chispas = [], proximo = 0;
    function cohete(x, y, fuerza){
      for(var i = 0; i < 46; i++){ var a = i/46*Math.PI*2 + azar(-.05,.05), v = fuerza*azar(.55,1); chispas.push({ x:x*W, y:y*H, px:x*W, py:y*H, vx:Math.cos(a)*v, vy:Math.sin(a)*v, vida:azar(1.4,2.1), edad:0 }); }
    }

    function red(t, dt){
      ca.clearRect(0,0,W,H); ca.globalCompositeOperation = 'lighter';
      var col = tramo(t, 2.3, 3.6);
      if(col){ // columna de energía desde la caja
        var g = ca.createLinearGradient(0, H*.625, 0, H*.3);
        g.addColorStop(0,'rgba(255,214,130,' + (.75*col*(.85 + .15*Math.sin(t*2.1))) + ')'); g.addColorStop(1,'rgba(255,180,60,0)');
        ca.fillStyle = g; ca.beginPath(); ca.moveTo(W*.34, H*.62); ca.lineTo(W*.66, H*.62); ca.lineTo(W*.86, H*.3); ca.lineTo(W*.14, H*.3); ca.closePath();
        ca.filter = 'blur(10px)'; ca.fill(); ca.filter = 'none';
      }
      var crece = tramo(t, 3, 5.6);
      var pos = nodos.map(function(n, i){ return [ (n[0] + Math.sin(t*.45 + i*1.7)*.008)*W, (n[1] + Math.cos(t*.38 + i*2.3)*.006)*H ]; });
      var sale = function(i){ return clamp(crece*1.8 - (1 - nodos[i][1]/.62)*1.1); };
      lazos.forEach(function(l, k){
        var a = sale(l.a), b = sale(l.b), ver = Math.min(a, b); if(!ver) return;
        var vaiven = k % 4 === 0 ? .5 + .5*Math.sin(t*.7 + l.fase) : 1;
        var p = pos[l.a], q = pos[l.b];
        ca.strokeStyle = 'rgba(255,205,110,' + (.3*ver*vaiven) + ')'; ca.lineWidth = .9;
        ca.beginPath(); ca.moveTo(p[0], p[1]); ca.lineTo(q[0], q[1]); ca.stroke();
        var u = (t*l.vel + l.fase) % 1.6;
        if(u < 1) brillo(ca, champan, p[0] + (q[0]-p[0])*u, p[1] + (q[1]-p[1])*u, 11, ver*vaiven);
      });
      pos.forEach(function(p, i){ brillo(ca, chispa, p[0], p[1], 14 + 8*Math.sin(t*1.4 + i*2), sale(i)); });
      // filamentos que suben desde la caja hacia el número
      if(crece) for(var f = 0; f < 5; f++){
        ca.strokeStyle = 'rgba(255,215,130,' + (.28*crece) + ')'; ca.lineWidth = 1.3; ca.beginPath();
        for(var s = 0; s <= 30; s++){
          var u = s/30, x = W*(.5 + Math.sin(u*5 + t*(.8 + f*.13) + f*1.26)*.19*u), y = H*(.615 - .28*u*crece);
          s ? ca.lineTo(x, y) : ca.moveTo(x, y);
        }
        ca.stroke();
      }
      ca.globalCompositeOperation = 'source-over';
    }
    function frente(t, dt){
      cd.clearRect(0,0,W,H); cd.globalCompositeOperation = 'lighter';
      var p = tramo(t, 2.4, 3.6);
      if(p){
        brillo(cd, champan, W*.5, H*.61, W*.55*p*(.9 + .1*Math.sin(t*2.3)), .6*p);
        polvo.forEach(function(g){
          var u = (g.f + t*g.v) % 1;
          brillo(cd, chispa, W*(.5 + g.x*(.1 + .3*u) + Math.sin(t + g.o)*.015), H*(.612 - u*.4), g.s*(1 - u*.5), p*Math.sin(u*Math.PI)*.95);
        });
      }
      luces.forEach(function(l){
        var on = tramo(t, 1 + l.orden*.045, 1.25 + l.orden*.045);
        var ciclo = .55 + .45*Math.sin(t*Math.PI*2/l.t + l.o);
        brillo(cd, chispa, l.x*W, l.y*H, l.s*(.8 + .3*ciclo), on*ciclo);
      });
      if(t >= 5){
        if(!proximo){ cohete(.14,.22,W*.34); cohete(.87,.07,W*.4); cohete(.9,.27,W*.26); proximo = t + .9; }
        else if(t >= proximo){ var der = Math.random() < .5; cohete(der ? azar(.84,.95) : azar(.05,.16), azar(.04,.28), W*azar(.18,.3)); proximo = t + (t < 9 ? .9 : azar(3.5,6.5)); }
      }
      chispas = chispas.filter(function(c){ return (c.edad += dt) < c.vida; });
      chispas.forEach(function(c){
        c.px = c.x; c.py = c.y; c.x += c.vx*dt; c.y += c.vy*dt;
        var roce = Math.pow(.22, dt); c.vx *= roce; c.vy = c.vy*roce + 22*dt;
        var a = 1 - c.edad/c.vida;
        cd.strokeStyle = 'rgba(255,206,110,' + a*.8 + ')'; cd.lineWidth = 1.2; cd.beginPath(); cd.moveTo(c.x - c.vx*.13, c.y - c.vy*.13); cd.lineTo(c.x, c.y); cd.stroke();
        brillo(cd, champan, c.x, c.y, 8, a);
      });
      cd.globalCompositeOperation = 'source-over';
    }

    function cuadro(t, dt){
      ['f1','f2','f3','f4','f5'].forEach(function(c, i){ escena.classList.toggle(c, t >= [1,9,10,12,13][i]); });
      var luzGeneral = .25 + .75*tramo(t, 1, 2.2);
      cielo.intensity = .55*luzGeneral; sol.intensity = 1.2*luzGeneral; r.toneMappingExposure = .55 + .55*luzGeneral;
      var encendido = tramo(t, 1.7, 2.6), abre = suave(tramo(t, 2.1, 3.5));
      borde.emissiveIntensity = encendido*(.55 + .2*Math.sin(t*1.7));
      fondoLuz.opacity = abre*.95; forro.emissiveIntensity = abre*(.55 + .08*Math.sin(t*2));
      hojas.forEach(function(h){ h.g.rotation.z = -h.lado*2.45*abre; });
      boca.position.set(0, -1.45, .4); boca.intensity = abre*(22 + 3*Math.sin(t*2.4));
      cintas.forEach(function(f){ f(t); });

      var sube = suave(tramo(t, 3.4, 6.2));
      numero.visible = t > 3.4;
      numero.position.set(0, -2.2 + 4.85*sube + (t > 6.2 ? Math.sin((t - 6.2)*.9)*.09 : 0), .3);
      numero.scale.setScalar(escala*(.12 + .88*sube));
      // giro completo al emerger y luego uno cada 20 s, de 4 s
      var giro = 0, fase = (t - 5) % 20;
      if(t >= 5 && fase < 4) giro = Math.PI*2*suave(fase/4);
      var calma = t > 9 ? tramo(t, 9, 11) : 0;
      numero.rotation.set(.08*(1 - sube) - .03 + Math.sin(t*.37)*.04*calma, giro + Math.sin(t*.5)*.17*calma, 0);
      oro.emissiveIntensity = .3 + (t >= 5 && fase < 4 ? Math.sin(fase/4*Math.PI)*.5 : 0) + .06*Math.sin(t*1.9);
      filo.opacity = .35 + .25*Math.sin(t*2.2);
      viajera.position.set(Math.sin(t*.8)*5, 3.5 + Math.cos(t*.6)*1.5, 3.5); viajera.intensity = sube*14;

      red(t, dt); frente(t, dt); r.render(mundo, camara);
    }

    var T = 0, previo = null, activo = false;
    function paso(ahora){
      if(!visible || document.hidden){ activo = false; previo = null; return; }
      var dt = previo === null ? 0 : Math.min(.25, (ahora - previo)/1000); previo = ahora;
      T += dt; cuadro(T, dt); requestAnimationFrame(paso);
    }
    lista = function(){ if(!activo && fijo === null && !document.body.classList.contains('locked')){ activo = true; requestAnimationFrame(paso); } };
    medir();
    r.compile(mundo, camara); // evita un tirón cuando aparece el número
    window.addEventListener('resize', function(){ medir(); if(!activo) cuadro(fijo === null ? T : fijo, 0); });
    document.addEventListener('visibilitychange', function(){ if(visible) lista(); });
    if(fijo !== null){ for(var k = Math.max(0, fijo - 2); k < fijo; k += .05) cuadro(k, .05); cuadro(fijo, .05); }
    else { cuadro(0, 0); if(visible) lista(); }
  }
})();
