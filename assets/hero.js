// Hero: a mapped code structure (files → symbols, CALLS/IMPORTS/TESTS) — the structures Physis observes.
// Gold = observed/CALLS, Violet = abstraction/IMPORTS, Red = tests/at-risk. Reduced-motion: static frame.
(function () {
  'use strict';
  var cv = document.querySelector('[data-hero]');
  if (!cv || !window.THREE) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var THREE = window.THREE;
  var renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.2, 8.8);
  var root = new THREE.Group(); scene.add(root);

  var C = {
    gold: new THREE.Color('#D4AF37'),
    violet: new THREE.Color('#7136CD'),
    lav: new THREE.Color('#B89AFF'),
    red: new THREE.Color('#E5484D'),
    white: new THREE.Color('#F7F1E8')
  };

  // --- kernel (the world) ---
  var kernel = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({ color: C.violet, wireframe: true, transparent: true, opacity: 0.55 })
  );
  root.add(kernel);
  var core = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 18, 18),
    new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.12 })
  );
  root.add(core);
  var corePts = new THREE.Points(
    new THREE.SphereGeometry(0.72, 18, 18),
    new THREE.PointsMaterial({ color: C.gold, size: 0.03, transparent: true, opacity: 0.9 })
  );
  root.add(corePts);

  // --- "files" (nodes Physis observes) ---
  var files = [
    { name: 'lib.rs',   p: [-2.8,  1.2,  0.4], s: [0.9, 0.55, 0.08] },
    { name: 'agent.rs', p: [ 2.7,  1.0, -0.2], s: [0.9, 0.55, 0.08] },
    { name: 'mcp.rs',   p: [-2.4, -1.3,  0.8], s: [0.85,0.5,  0.08] },
    { name: 'world.rs', p: [ 2.5, -1.2,  0.6], s: [0.95,0.55, 0.08] },
    { name: 'tests.rs', p: [ 0.0, -2.5, -0.2], s: [0.85,0.5,  0.08] },
    { name: 'graph.rs', p: [ 0.2,  2.6, -0.4], s: [0.85,0.5,  0.08] }
  ];
  var fileMeshes = [];
  files.forEach(function (f) {
    var box = new THREE.Mesh(
      new THREE.BoxGeometry(f.s[0], f.s[1], f.s[2]),
      new THREE.MeshBasicMaterial({ color: C.white, wireframe: true, transparent: true, opacity: 0.35 })
    );
    box.position.set(f.p[0], f.p[1], f.p[2]);
    root.add(box);
    // a small "symbol" dot inside the file
    var dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshBasicMaterial({ color: C.gold }));
    dot.position.set(f.p[0] - 0.15, f.p[1] + 0.05, f.p[2] + 0.08);
    root.add(dot);
    fileMeshes.push({ box: box, dot: dot, base: f.p.slice() });
  });

  function line(a, b, color, opacity) {
    var geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a[0],a[1],a[2]), new THREE.Vector3(b[0],b[1],b[2])]);
    var mat = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity || 0.55 });
    var l = new THREE.Line(geo, mat); root.add(l); return l;
  }

  // typed relations (what Physis maps)
  var edges = [
    { a: files[0].p, b: files[1].p, c: C.gold,   o: 0.75 }, // CALLS
    { a: files[1].p, b: files[3].p, c: C.gold,   o: 0.7  },
    { a: files[0].p, b: files[2].p, c: C.violet, o: 0.65 }, // IMPORTS
    { a: files[2].p, b: files[3].p, c: C.violet, o: 0.65 },
    { a: files[5].p, b: files[0].p, c: C.violet, o: 0.55 },
    { a: files[4].p, b: files[1].p, c: C.red,    o: 0.8  }, // TESTS / at-risk
    { a: files[4].p, b: files[3].p, c: C.red,    o: 0.7  },
    // to kernel
    { a: files[0].p, b: [0,0,0],    c: C.lav,    o: 0.25 },
    { a: files[1].p, b: [0,0,0],    c: C.lav,    o: 0.25 },
    { a: files[2].p, b: [0,0,0],    c: C.lav,    o: 0.2  },
    { a: files[3].p, b: [0,0,0],    c: C.lav,    o: 0.25 },
    { a: files[4].p, b: [0,0,0],    c: C.lav,    o: 0.2  },
    { a: files[5].p, b: [0,0,0],    c: C.lav,    o: 0.2  }
  ];
  edges.forEach(function (e) { line(e.a, e.b, e.c, e.o); });

  // orbiting "symbol" particles (observations)
  var N = 260, pos = new Float32Array(N * 3);
  for (var i = 0; i < N; i++) {
    var a = Math.random() * Math.PI * 2, r = 1.6 + Math.random() * 2.6, y = (Math.random() - 0.5) * 2.2;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(a) * r;
  }
  var pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var pts = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: C.gold, size: 0.028, transparent: true, opacity: 0.75 }));
  root.add(pts);

  // a faint floor/grid plane for "mapped structure" feel
  var grid = new THREE.GridHelper(10, 20, 0x7136CD, 0x2a2235);
  grid.position.y = -3.1; grid.material.transparent = true; grid.material.opacity = 0.22; root.add(grid);

  function size() {
    var b = cv.getBoundingClientRect();
    renderer.setSize(b.width, b.height, false);
    camera.aspect = b.width / b.height; camera.updateProjectionMatrix();
    root.position.x = b.width > 900 ? 2.2 : 0;
    root.position.y = b.width > 900 ? -0.1 : 0;
  }
  size(); window.addEventListener('resize', size);
  var mx = 0, my = 0, sy = 0;
  window.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  window.addEventListener('scroll', function () { sy = window.scrollY; }, { passive: true });

  var t = 0;
  function frame() {
    t += 0.004;
    kernel.rotation.y += 0.003; kernel.rotation.x += 0.0012;
    corePts.rotation.y -= 0.002;
    pts.rotation.y += 0.0008;
    fileMeshes.forEach(function (fm, k) {
      fm.box.rotation.y = Math.sin(t + k) * 0.08;
      fm.box.position.y = fm.base[1] + Math.sin(t * 0.9 + k) * 0.06;
      fm.dot.position.y = fm.box.position.y + 0.05;
    });
    root.rotation.y = t * 0.18 + mx * 0.45;
    root.rotation.x = -0.12 - my * 0.25;
    root.position.z = -sy * 0.0005;
    renderer.render(scene, camera);
  }
  if (reduce) { frame(); return; }
  (function loop() { frame(); requestAnimationFrame(loop); })();
})();
