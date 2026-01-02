// Three.js 3D animations for Nirmala Memorial College
(function(){
  try {
    const loginContainer = document.getElementById('login-3d');
    const heroContainer = document.getElementById('hero-3d');
    const aboutContainer = document.getElementById('about-3d');
    const logoContainer = document.getElementById('logo-3d');
    // proceed even if some containers are missing; login should exist
    if(!loginContainer && !heroContainer && !aboutContainer && !logoContainer) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const clock = new THREE.Clock();

  // --- LOGIN SCENE (full-screen cube) ---
  let login = null;
  if(loginContainer){
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, canvas:loginContainer});
    renderer.setPixelRatio(pixelRatio);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    camera.position.set(0,0,6);

    const light = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(light);

    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(5,5,5);
    scene.add(dir);

    const geom = new THREE.BoxGeometry(1.8,1.8,1.8);
    const mat = new THREE.MeshStandardMaterial({color:0xe6d8ff, metalness:0.4, roughness:0.2});
    const cube = new THREE.Mesh(geom, mat);
    scene.add(cube);

    login = {container: loginContainer, scene, renderer, camera, cube};
  }

  // --- HERO SCENE ---
  let hero = null;
  if(heroContainer){
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(pixelRatio);
    heroContainer.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1000);
    camera.position.set(8,3.6,8);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x444466, 0.55);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(6,10,8);
    scene.add(dir);

    // Replace detailed college model with a compact animated abstract object
    const group = new THREE.Group();

    // Core: a softly shaded icosahedron
    const coreMat = new THREE.MeshStandardMaterial({color:0x7bdff6, metalness:0.2, roughness:0.35, emissive:0x0b2340, emissiveIntensity:0.06});
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 2), coreMat);
    core.position.set(0, 1.2, 0);
    group.add(core);

    // Decorative rings: three torus rings with different tilts and colors
    const rings = [];
    const ringColors = [0xffb86b, 0xd6a8ff, 0x9fe7c1];
    for(let i=0;i<3;i++){
      const r = 2.2 + i*0.24;
      const torMat = new THREE.MeshStandardMaterial({color:ringColors[i], metalness:0.3, roughness:0.4, emissive:ringColors[i], emissiveIntensity:0.02});
      const tor = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 16, 64), torMat);
      tor.rotation.x = (i*0.32) + 0.2;
      tor.rotation.y = (i*0.18);
      tor.position.set(0, 1.2, 0);
      group.add(tor);
      rings.push(tor);
    }

    // Orbiting small cubes for motion
    const movers = [];
    const moverMat = new THREE.MeshStandardMaterial({color:0xffffff, metalness:0.3, roughness:0.6});
    for(let m=0;m<6;m++){
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.18,0.18,0.18), moverMat);
      const angle = (m/6) * Math.PI * 2;
      box.position.set(Math.cos(angle)*3.0, 1.2 + (Math.sin(angle)*0.18), Math.sin(angle)*3.0);
      group.add(box);
      movers.push(box);
    }

    // soft ground plane for shadow/reflection feel
    const gmat = new THREE.MeshStandardMaterial({color:0x0b1120, roughness:1, metalness:0});
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40,40), gmat);
    ground.rotation.x = -Math.PI/2;
    ground.position.y = 0.01;
    scene.add(ground);

    group.position.y = 0;
    scene.add(group);

    // save animated parts to group userdata
    group.userData.rings = rings;
    group.userData.movers = movers;
    group.userData.core = core;
    // store group on hero for later animation

    // create a few drifting cloud panels to add depth
    const cloudMat = new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:0.12, depthWrite:false});
    const clouds = [];
    for(let i=0;i<3;i++){
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(8 + Math.random()*6, 3 + Math.random()*2), cloudMat);
      plane.rotation.x = -0.12;
      plane.position.set(-12 + i*10 + Math.random()*4, 3.6 + 0.6*i, -3 + Math.random()*2);
      plane.material.opacity = 0.08 + Math.random()*0.12;
      scene.add(plane);
      clouds.push(plane);
    }

    // attach windows and clouds to hero object for animation
    hero = {container: heroContainer, scene, renderer, camera, group, windows: group.userData.windows || [], clouds};
  }

  // --- ABOUT SCENE ---
  let about = null;
  if(aboutContainer){
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(pixelRatio);
    aboutContainer.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
    camera.position.set(0,0,6);

    const amb = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(amb);
    const L = new THREE.DirectionalLight(0xffffff, 0.8);
    L.position.set(5,5,5);
    scene.add(L);

    // small campus model for About section: building + tree + rotating book
    const campus = new THREE.Group();
    const bWall = new THREE.MeshStandardMaterial({color:0xf3f7ff, roughness:0.55});
    const bGlass = new THREE.MeshStandardMaterial({color:0x0b2b4a, metalness:0.2, roughness:0.1, opacity:0.9, transparent:true});
    const bRoof = new THREE.MeshStandardMaterial({color:0x1f3be6});
    const bTrim = new THREE.MeshStandardMaterial({color:0x2b3d66});

    const building = new THREE.Mesh(new THREE.BoxGeometry(2.2,1.4,1.6), bWall);
    building.position.set(0,0.8,0);
    campus.add(building);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6,0.6,4), bRoof);
    roof.rotation.y = Math.PI/4;
    roof.position.set(0,1.6,0);
    campus.add(roof);

    // windows
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.38,0.38), bGlass);
    win.position.set(-0.5,0.95,0.82);
    campus.add(win);
    const win2 = win.clone(); win2.position.x = 0.5; campus.add(win2);

    // small tree
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.6,8), new THREE.MeshStandardMaterial({color:0x6b4b32}));
    trunk.position.set(-1.1,0.3,-0.4);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.26,12,8), new THREE.MeshStandardMaterial({color:0x2f7a2c}));
    leaves.position.set(-1.1,0.75,-0.4);
    campus.add(trunk); campus.add(leaves);

    // rotating book/icon above building
    const bookMat = new THREE.MeshStandardMaterial({color:0xffd27a});
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.32,0.06,0.22), bookMat);
    book.position.set(0,1.95,0);
    campus.add(book);

    scene.add(campus);
    about = {container: aboutContainer, scene, renderer, camera, campus, book};
  }

  // --- STARS BACKGROUND ---
  let stars = null;
  const starsContainer = document.getElementById('stars-bg');
  if(starsContainer){
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    starsContainer.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(60, 1, 1, 2500);
    camera.position.z = 600;

    // parallax state (updated by mouse/touch)
    let starParallax = {tx:0, ty:0};

    // pointer handlers
    function onPointerMove(e){
      const cx = (e.clientX !== undefined) ? e.clientX : (e.touches && e.touches[0] && e.touches[0].clientX) || window.innerWidth/2;
      const cy = (e.clientY !== undefined) ? e.clientY : (e.touches && e.touches[0] && e.touches[0].clientY) || window.innerHeight/2;
      const nx = (cx / window.innerWidth) - 0.5; // -0.5 .. 0.5
      const ny = (cy / window.innerHeight) - 0.5;
      // scale to subtle camera offset
      starParallax.tx = nx * 120; // horizontal range
      starParallax.ty = -ny * 70; // vertical range (invert for natural feel)
    }
    window.addEventListener('mousemove', onPointerMove, {passive:true});
    window.addEventListener('touchmove', onPointerMove, {passive:true});

    const starCount = 1200;
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0x9be7ff),
      new THREE.Color(0xd8b4ff),
      new THREE.Color(0xc8ffd6),
      new THREE.Color(0xffe1c6),
      new THREE.Color(0xffffff)
    ];

    for(let i=0;i<starCount;i++){
      const r = 200 + Math.random() * 1200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      positions[i*3] = x;
      positions[i*3 + 1] = y;
      positions[i*3 + 2] = z;
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i*3] = c.r;
      colors[i*3 + 1] = c.g;
      colors[i*3 + 2] = c.b;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({size:2.0, vertexColors:true, transparent:true, opacity:0.95});
    const points = new THREE.Points(geom, mat);
    scene.add(points);

    // add a refined procedural dragon-like flyer to the starfield
    const dragonGroup = new THREE.Group();

    // spine points for a smooth tube body
    const spinePts = [];
    for(let i=0;i<14;i++){
      const x = -i * 8;
      const y = Math.sin(i * 0.35) * 2.2;
      const z = Math.cos(i * 0.22) * 1.6;
      spinePts.push(new THREE.Vector3(x, y, z));
    }
    const spineCurve = new THREE.CatmullRomCurve3(spinePts);
    const bodyMat = new THREE.MeshStandardMaterial({color:0x1fbf9a, metalness:0.15, roughness:0.45, emissive:0x052e25, emissiveIntensity:0.01});
    const body = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 64, 4.6, 10, false), bodyMat);
    body.position.set(0,1.2,0);
    dragonGroup.add(body);

    // add segmented spheres along the spine for a scaly look and anchors for animation
    const segments = [];
    const segMat = new THREE.MeshStandardMaterial({color:0x16a887, metalness:0.2, roughness:0.5});
    for(let i=1;i<spinePts.length;i++){
      const s = new THREE.Mesh(new THREE.SphereGeometry(4.6 - i*0.16, 10, 8), segMat);
      s.position.copy(spinePts[i]);
      s.position.add(new THREE.Vector3(0,1.2,0));
      dragonGroup.add(s);
      segments.push(s);
    }

    // head: sphere + snout + eyes
    const headMat = new THREE.MeshStandardMaterial({color:0x29e0b0, metalness:0.18, roughness:0.35, emissive:0x04382f, emissiveIntensity:0.02});
    const head = new THREE.Mesh(new THREE.SphereGeometry(6.8, 16, 12), headMat);
    head.position.set(0,1.2,0);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.6, 10, 8), headMat);
    snout.rotation.z = Math.PI/2;
    snout.position.set(-10,0.0,0);
    head.add(snout);
    const eyeMat = new THREE.MeshStandardMaterial({color:0x061a12, metalness:0.1, roughness:0.6});
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.9,8,6), eyeMat);
    const eyeR = eyeL.clone();
    eyeL.position.set(2,-1.2,-2.2);
    eyeR.position.set(2,-1.2,2.2);
    head.add(eyeL); head.add(eyeR);
    dragonGroup.add(head);

    // wings: extruded curved shapes for a more natural dragon wing
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0,0);
    wingShape.quadraticCurveTo(18,6,34,0);
    wingShape.quadraticCurveTo(22,-8,0,0);
    const extrudeOpts = {depth:0.6, bevelEnabled:false};
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, extrudeOpts);
    const wingMat = new THREE.MeshStandardMaterial({color:0x60e0c2, side:THREE.DoubleSide, transparent:true, opacity:0.95});
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.scale.set(0.9,0.9,0.9);
    leftWing.rotation.x = -0.3;
    leftWing.rotation.z = 0.18;
    leftWing.position.set(-2,2,-6);
    const rightWing = leftWing.clone();
    rightWing.rotation.z = -0.18;
    rightWing.position.set(-2,2,6);
    dragonGroup.add(leftWing); dragonGroup.add(rightWing);

    // tail tip
    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(3.4, 8, 8), new THREE.MeshStandardMaterial({color:0x118f73}));
    tailTip.position.set(-spinePts.length*8 - 6, 1.2, 0);
    tailTip.rotation.z = Math.PI/2;
    dragonGroup.add(tailTip);

    // position and add to scene
    dragonGroup.position.set(0,40,-420);

    // soft glow sprite on head
    const spriteMat = new THREE.SpriteMaterial({color:0x2fe0b3, blending:THREE.AdditiveBlending, opacity:0.9});
    const headGlow = new THREE.Sprite(spriteMat);
    headGlow.scale.set(36,36,1);
    head.add(headGlow);

    // trailing particle tail buffer
    const trailCount = 96;
    const trailPositions = new Float32Array(trailCount * 3);
    for(let i=0;i<trailCount;i++){
      trailPositions[i*3] = dragonGroup.position.x;
      trailPositions[i*3+1] = dragonGroup.position.y;
      trailPositions[i*3+2] = dragonGroup.position.z;
    }
    const trailGeom = new THREE.BufferGeometry();
    trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({size:3.2, color:0x78ffe0, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending});
    const trailPoints = new THREE.Points(trailGeom, trailMat);
    scene.add(trailPoints);
    scene.add(dragonGroup);

    // Advanced Background Enhancements

    // 1. Nebula Clouds - volumetric gas clouds
    const nebulaGroup = new THREE.Group();
    const nebulaCount = 3;
    for(let n=0;n<nebulaCount;n++){
      const nebulaGeo = new THREE.SphereGeometry(200 + Math.random()*100, 32, 32);
      const nebulaMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color().setHSL(Math.random(), 0.7, 0.3),
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide
      });
      const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
      nebula.position.set(
        (Math.random()-0.5)*800,
        (Math.random()-0.5)*400,
        -800 - Math.random()*400
      );
      nebulaGroup.add(nebula);
    }
    scene.add(nebulaGroup);

    // 2. Shooting Stars - occasional bright streaks
    const shootingStars = [];
    const shootingStarCount = 5;
    for(let s=0;s<shootingStarCount;s++){
      const starGeo = new THREE.BufferGeometry();
      const starPositions = new Float32Array(2 * 3);
      starPositions[0] = 0; starPositions[1] = 0; starPositions[2] = 0;
      starPositions[3] = 0; starPositions[4] = 0; starPositions[5] = -50;
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending
      });
      const shootingStar = new THREE.Line(starGeo, starMat);
      shootingStar.position.set(
        (Math.random()-0.5)*1000,
        200 + Math.random()*200,
        -200 - Math.random()*400
      );
      shootingStar.userData.active = false;
      shootingStar.userData.speed = 2 + Math.random()*3;
      shootingStar.userData.life = 0;
      shootingStars.push(shootingStar);
      scene.add(shootingStar);
    }

    // 3. Floating Asteroids - small rocky bodies
    const asteroids = [];
    const asteroidCount = 8;
    for(let a=0;a<asteroidCount;a++){
      const asteroidGeo = new THREE.DodecahedronGeometry(3 + Math.random()*5, 0);
      const asteroidMat = new THREE.MeshStandardMaterial({
        color: 0x666666,
        roughness: 0.9,
        metalness: 0.1
      });
      const asteroid = new THREE.Mesh(asteroidGeo, asteroidMat);
      asteroid.position.set(
        (Math.random()-0.5)*1200,
        (Math.random()-0.5)*600,
        -600 - Math.random()*600
      );
      asteroid.rotation.set(Math.random()*Math.PI*2, Math.random()*Math.PI*2, Math.random()*Math.PI*2);
      asteroid.userData.rotationSpeed = {
        x: (Math.random()-0.5)*0.02,
        y: (Math.random()-0.5)*0.02,
        z: (Math.random()-0.5)*0.02
      };
      asteroids.push(asteroid);
      scene.add(asteroid);
    }

    // 4. Distant Galaxy - spiral galaxy in background
    const galaxyGeo = new THREE.RingGeometry(300, 600, 64);
    const galaxyMat = new THREE.MeshBasicMaterial({
      color: 0x4488ff,
      transparent: true,
      opacity: 0.03,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const galaxy = new THREE.Mesh(galaxyGeo, galaxyMat);
    galaxy.position.set(0, 0, -1500);
    galaxy.rotation.x = Math.PI/3;
    scene.add(galaxy);

    stars = {container: starsContainer, scene, renderer, camera, points, dragon: {group: dragonGroup, head, segments, leftWing, rightWing, tailTip, headGlow, trailPoints, trailPositions}, nebulaGroup, shootingStars, asteroids, galaxy};
  }

  // --- LOGO SCENE (refined extruded 'N') ---
  let logo = null;
  if(logoContainer){
    const scene = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(pixelRatio);
    logoContainer.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
    camera.position.set(0,0,120);

    const amb = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(20,20,10);
    scene.add(dir);

    // Create a canvas-textured 'N' using Bebas Neue font and map it to a thin 3D block
    const canvasSize = 1024;
    const cvs = document.createElement('canvas');
    cvs.width = canvasSize; cvs.height = canvasSize;
    const ctx = cvs.getContext('2d');
    // fill transparent background
    ctx.clearRect(0,0,canvasSize,canvasSize);
    // text style using Bebas Neue loaded via Google Fonts
    const fontSize = 820;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${fontSize}px "Bebas Neue", sans-serif`;
    // red gradient for the 'N' (deep to bright)
    const grad = ctx.createLinearGradient(0, canvasSize*0.2, 0, canvasSize*0.8);
    grad.addColorStop(0, '#440003');
    grad.addColorStop(0.5, '#b30000');
    grad.addColorStop(1, '#ff4b4b');
    ctx.fillStyle = grad;
    ctx.fillText('N', canvasSize/2, canvasSize/2 + 12);

    const tex = new THREE.CanvasTexture(cvs);
    tex.minFilter = THREE.LinearFilter;
    tex.needsUpdate = true;

    // plane for front face using the canvas texture
    const planeW = 88, planeH = 130, depth = 12;
    const frontMat = new THREE.MeshStandardMaterial({map: tex, transparent:true, metalness:0.5, roughness:0.18, emissive:0x330000, emissiveIntensity:0.08});
    const front = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), frontMat);
    front.position.z = depth * 0.5 + 0.1;

    // thin rim highlight front overlay (subtle additive glow)
    const rimMat = new THREE.MeshStandardMaterial({color:0xff6b6b, transparent:true, opacity:0.06, blending:THREE.AdditiveBlending});
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(planeW * 1.02, planeH * 1.02), rimMat);
    rim.position.z = depth * 0.5 + 0.4;

    // group with only the textured front and a subtle rim — no background block or particles
    const group = new THREE.Group();
    group.add(front);
    group.add(rim);
    scene.add(group);

    logo = {container: logoContainer, scene, renderer, camera, group, meshN: front, rim, canvas: cvs};
  }

  // shared resize for all renderers
  function resizeAll(){
    if(login){
      const w = login.container.clientWidth;
      const h = login.container.clientHeight;
      login.renderer.setSize(w,h,true);
      login.camera.aspect = w/h;
      login.camera.updateProjectionMatrix();
    }
    if(hero){
      const w = hero.container.clientWidth;
      const h = hero.container.clientHeight;
      hero.renderer.setSize(w,h,true);
      hero.camera.aspect = w/h;
      hero.camera.updateProjectionMatrix();
    }
    if(about){
      const w = about.container.clientWidth;
      const h = about.container.clientHeight;
      about.renderer.setSize(w,h,true);
      about.camera.aspect = w/h;
      about.camera.updateProjectionMatrix();
    }
    if(stars){
      const w = stars.container.clientWidth || window.innerWidth;
      const h = stars.container.clientHeight || window.innerHeight;
      stars.renderer.setSize(w, h, true);
      stars.camera.aspect = w / h;
      stars.camera.updateProjectionMatrix();
    }
    if(logo){
      const w = logo.container.clientWidth || 128;
      const h = logo.container.clientHeight || 128;
      logo.renderer.setSize(w, h, true);
      logo.camera.aspect = w / h;
      logo.camera.updateProjectionMatrix();
    }
  }
  window.addEventListener('resize', resizeAll);
  resizeAll();

  // animate both
  function animate(){
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if(hero){
      // Keep the collage static on the welcome page (#home). Otherwise orbit.
      const isHome = (!window.location.hash || window.location.hash === '#home');
      if(isHome){
        // subtle idle bob on the welcome page: gentle camera oscillation (not orbit)
        const baseX = 8, baseY = 3.6, baseZ = 8;
        const bobRadius = 0.12; // horizontal amplitude
        const bobY = 0.06; // vertical amplitude
        const slow = 0.4; // speed multiplier
        const cx = baseX + Math.sin(t * slow * 0.9) * bobRadius * 0.6;
        const cz = baseZ + Math.cos(t * slow * 0.9) * bobRadius * 0.6;
        const cy = baseY + Math.sin(t * slow * 1.4) * bobY * 0.9;
        hero.camera.position.set(cx, cy, cz);
        hero.camera.lookAt(hero.group.position.x, hero.group.position.y + 1.2, hero.group.position.z);
      } else {
        // orbit the camera slowly around the college for other sections
        const radius = 9.2;
        const ang = t * 0.08 + Math.PI / 8;
        hero.camera.position.x = Math.cos(ang) * radius;
        hero.camera.position.z = Math.sin(ang) * radius;
        hero.camera.position.y = 3.6 + Math.sin(t * 0.25) * 0.12;
        hero.camera.lookAt(hero.group.position.x, hero.group.position.y + 1.2, hero.group.position.z);
      }
      // animate abstract model: rotate rings and float small movers
      if(hero.group && hero.group.userData){
        const rings = hero.group.userData.rings || [];
        rings.forEach((r, i)=>{ r.rotation.y = t * (0.3 + i*0.12) * (i%2? -1 : 1); });
        const movers = hero.group.userData.movers || [];
        movers.forEach((mov, idx)=>{
          const speed = 0.6 + idx*0.05;
          const a = t * speed + idx;
          mov.position.x = Math.cos(a) * (3.0 + Math.sin(a*0.4)*0.12);
          mov.position.z = Math.sin(a) * (3.0 + Math.cos(a*0.5)*0.12);
          mov.position.y = 1.2 + Math.sin(a*1.2) * 0.12;
          mov.rotation.x += 0.01 + idx*0.002;
          mov.rotation.y += 0.015 + idx*0.002;
        });
        // subtle core emission pulse
        const core = hero.group.userData.core;
        if(core && core.material){ core.material.emissiveIntensity = 0.04 + Math.abs(Math.sin(t*0.9)) * 0.06; }
        // gentle group rotation/bob
        hero.group.rotation.y = Math.sin(t*0.12) * 0.04;
        hero.group.position.y = Math.sin(t*0.6) * 0.02;
      }
      hero.renderer.render(hero.scene, hero.camera);
    }
    if(about){
      // gentle rotation of the small campus book/icon
      if(about.book){
        about.book.rotation.x = t * 1.1;
        about.book.rotation.y = t * 0.6;
      }
      about.renderer.render(about.scene, about.camera);
    }
    if(login){
      login.cube.rotation.x = t * 0.9;
      login.cube.rotation.y = t * 0.6;
      login.renderer.render(login.scene, login.camera);
    }
    if(stars){
      // slow rotation
      stars.points.rotation.y = t * 0.02;
      stars.points.rotation.x = Math.sin(t * 0.01) * 0.02;

      // smooth parallax: lerp camera position toward pointer target
      if(typeof stars.camera !== 'undefined'){
        // use small lerp factor to smooth motion
        const lerp = 0.06;
        // current targets live in starParallax on creation scope — guard if undefined
        if(typeof starParallax !== 'undefined'){
          stars.camera.position.x += (starParallax.tx - stars.camera.position.x) * lerp;
          stars.camera.position.y += (starParallax.ty - stars.camera.position.y) * lerp;
        }
      }

      // Animate nebula clouds - slow rotation and pulsing
      if(stars.nebulaGroup){
        stars.nebulaGroup.rotation.y = t * 0.005;
        stars.nebulaGroup.children.forEach((nebula, i) => {
          nebula.rotation.x = t * 0.01 + i * 0.5;
          nebula.material.opacity = 0.08 + Math.sin(t * 0.3 + i) * 0.02;
        });
      }

      // Animate shooting stars - random activation
      if(stars.shootingStars){
        stars.shootingStars.forEach((star, i) => {
          if(!star.userData.active && Math.random() < 0.001){ // 0.1% chance per frame
            star.userData.active = true;
            star.userData.life = 0;
            star.material.opacity = 1;
            // Reset position
            star.position.set(
              (Math.random()-0.5)*1000,
              200 + Math.random()*200,
              -200
            );
          }

          if(star.userData.active){
            star.userData.life += 0.016; // ~60fps
            const progress = star.userData.life * star.userData.speed;
            star.position.z = -200 - progress * 50;

            // Fade out
            star.material.opacity = Math.max(0, 1 - star.userData.life * 0.5);

            if(star.userData.life > 2){ // 2 seconds
              star.userData.active = false;
              star.material.opacity = 0;
            }
          }
        });
      }

      // Animate asteroids - slow rotation
      if(stars.asteroids){
        stars.asteroids.forEach((asteroid, i) => {
          asteroid.rotation.x += asteroid.userData.rotationSpeed.x;
          asteroid.rotation.y += asteroid.userData.rotationSpeed.y;
          asteroid.rotation.z += asteroid.userData.rotationSpeed.z;
          // Subtle orbital motion
          asteroid.position.x += Math.sin(t * 0.1 + i) * 0.1;
          asteroid.position.y += Math.cos(t * 0.08 + i) * 0.05;
        });
      }

      // Animate distant galaxy - very slow rotation
      if(stars.galaxy){
        stars.galaxy.rotation.z = t * 0.002;
        stars.galaxy.material.opacity = 0.03 + Math.sin(t * 0.05) * 0.01;
      }

      // animate dragon if present
      if(stars.dragon){
        const d = stars.dragon;
        const g = d.group;
        const head = d.head;
        const segs = d.segments;
        const lw = d.leftWing, rw = d.rightWing;
        const tail = d.tailTip;

        // orbit around center in a large circle
        const radius = 420;
        const angle = t * 0.26; // speed
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = 40 + Math.sin(t * 0.4) * 28; // bob
        g.position.set(x, y, z);

        // orient to travel direction
        const lookAtX = Math.cos(angle + 0.02) * radius;
        const lookAtZ = Math.sin(angle + 0.02) * radius;
        g.lookAt(lookAtX, 0, lookAtZ);


        // body segments follow with phase offsets along the orbital path
        for(let i=0;i<segs.length;i++){
          const phase = angle - (i+1) * 0.18;
          const sx = Math.cos(phase) * (radius - (i*6));
          const sz = Math.sin(phase) * (radius - (i*6));
          const sy = 40 + Math.sin(t * 0.4 - i*0.12) * 18 - i*0.6;
          segs[i].position.lerp(new THREE.Vector3(sx, sy, sz), 0.24);
        }

        // wings flap
        const flap = Math.sin(t * 8) * 0.9;
        lw.rotation.z = 0.18 + flap * 0.6;
        rw.rotation.z = -0.18 - flap * 0.6;

        // tail wags slowly
        tail.rotation.y = Math.sin(t * 1.2) * 0.8;

        // update head glow position (sprite is attached so follows automatically)
        if(d.headGlow) d.headGlow.material.opacity = 0.6 + Math.abs(Math.sin(t*2))*0.35;

        // update trail: push current head world position to trail buffer (shift array)
        if(d.trailPoints){
          const arr = d.trailPositions;
          // shift positions back
          for(let k = arr.length - 3; k >= 3; k -= 3){
            arr[k] = arr[k-3]; arr[k+1] = arr[k-2]; arr[k+2] = arr[k-1];
          }
          // write head world position into start
          const wp = new THREE.Vector3();
          d.head.getWorldPosition(wp);
          arr[0] = wp.x; arr[1] = wp.y; arr[2] = wp.z;
          d.trailPoints.geometry.attributes.position.needsUpdate = true;
        }
      }

      stars.renderer.render(stars.scene, stars.camera);
    }
    if(logo){
      // refined idle animation for the extruded 'N'
      logo.group.rotation.y = Math.sin(t * 0.8) * 0.24;
      logo.group.rotation.x = Math.sin(t * 0.5) * 0.04 - 0.06;
      logo.group.position.y = Math.sin(t * 0.9) * 0.9;
      // pulse rim emissive and particle movement
      if(logo.meshN && logo.meshN.material) logo.meshN.material.emissiveIntensity = 0.03 + Math.abs(Math.sin(t * 1.6)) * 0.08;
      if(logo.rim && logo.rim.material) logo.rim.material.opacity = 0.02 + Math.abs(Math.sin(t * 1.2)) * 0.04;
      logo.renderer.render(logo.scene, logo.camera);
    }
  }
  animate();

  // footer year
  const y = new Date().getFullYear();
  const el = document.getElementById('year');
  if(el) el.textContent = y;

  // contact form
  const form = document.getElementById('contact-form');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if(!name || !email || !message){
        alert('Please fill in all fields.');
        return;
      }
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!emailRegex.test(email)){
        alert('Please enter a valid email address.');
        return;
      }
      // Sanitize inputs
      const sanitizedName = name.replace(/[<>\"']/g, '');
      const sanitizedMessage = message.replace(/[<>\"']/g, '');
      alert('Thank you! Your message has been received.');
      form.reset();
    });
  }

  // Admissions apply form handling
  const applyForm = document.getElementById('apply-form');
  const applyMsg = document.getElementById('apply-msg');
  if(applyForm){
    applyForm.addEventListener('submit', function(e){
      e.preventDefault();
      // simple validation for required fields
      const data = new FormData(applyForm);
      const payload = {};
      for(const [k,v] of data.entries()) payload[k] = v.trim();

      if(!payload.fullName || !payload.email || !payload.phone || !payload.programme){
        applyMsg.textContent = 'Please complete required fields: name, email, phone and programme.';
        applyMsg.style.color = '#a33';
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!emailRegex.test(payload.email)){
        applyMsg.textContent = 'Please enter a valid email address.';
        applyMsg.style.color = '#a33';
        return;
      }

      // phone basic normalization
      const phoneClean = payload.phone.replace(/[^0-9+]/g,'');
      payload.phone = phoneClean;

      // Sanitize inputs
      payload.fullName = payload.fullName.replace(/[<>\"']/g, '');
      if(payload.programme) payload.programme = payload.programme.replace(/[<>\"']/g, '');

      // store application in localStorage as demo (replace with server POST in real site)
      try{
        const existing = JSON.parse(localStorage.getItem('nmfc_applications') || '[]');
        existing.push(Object.assign({submittedAt: new Date().toISOString()}, payload));
        localStorage.setItem('nmfc_applications', JSON.stringify(existing));
      } catch(err){
        console.error('Storage error', err);
      }

      applyMsg.textContent = 'Application submitted. We will contact you with next steps.';
      applyMsg.style.color = '#0a6';
      applyForm.reset();
    });
  }

  // Login form handling: simple client-side check and hide overlay
  const loginForm = document.getElementById('login-form');
  const overlay = document.getElementById('login-overlay');
  if(loginForm && overlay){
    loginForm.addEventListener('submit', function(e){
      e.preventDefault();
      const u = loginForm.username.value.trim();
      const p = loginForm.password.value.trim();
      if(!u || !p){
        alert('Please enter username and password');
        return;
      }
      // simple visual hide; in real site replace with proper auth
      overlay.classList.add('hidden');
      setTimeout(()=>{ overlay.style.display = 'none'; resizeAll(); }, 420);
    });
  }

  // Department toggles: hide/show department details
  const deptToggles = document.querySelectorAll('.dept-toggle');
  if(deptToggles.length){
    deptToggles.forEach(btn=>{
      const box = btn.closest('.about-box');
      const bodyId = btn.getAttribute('aria-controls');
      const body = document.getElementById(bodyId);
      // ensure initially closed
      if(box) box.classList.remove('open');
      btn.addEventListener('click', ()=>{
        const isOpen = box.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        // animate maxHeight by setting inline style if needed
        if(isOpen){
          body.style.maxHeight = body.scrollHeight + 'px';
        } else {
          body.style.maxHeight = '0px';
        }
      });
    });
  }

  // Scroll reveal for department boxes using IntersectionObserver
  const deptBoxes = document.querySelectorAll('.about-box');
  if(deptBoxes.length && 'IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        const el = entry.target;
        if(entry.isIntersecting){
          el.classList.add('in-view');
          // unobserve once revealed
          io.unobserve(el);
        }
      });
    }, {threshold: 0.12});
    deptBoxes.forEach((b)=> io.observe(b));
  } else {
    // fallback: reveal all
    deptBoxes.forEach(b=> b.classList.add('in-view'));
  }
  } catch (error) {
    console.error('Error initializing 3D animations:', error);
    // Fallback: hide 3D containers if initialization fails
    const containers = ['login-3d', 'hero-3d', 'about-3d', 'stars-bg', 'logo-3d'];
    containers.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }
})();
