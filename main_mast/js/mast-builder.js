/**
 * Main mast geometry. Built deck-up from measured dimensions in MAST_DIM.
 *
 * Coordinates: X starboard+, Y up, Z forward+.
 * Origin: column centreline at monkey-bridge deck.
 */

/* global THREE, MAST_DIM */

const MastBuilder = (() => {
  const D = MAST_DIM;
  const SEG = 24;

  const MAT_STEEL = new THREE.MeshStandardMaterial({
    color: 0xf2eee6, roughness: 0.55, metalness: 0.45, side: THREE.DoubleSide,
  });
  const MAT_DARK = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a, roughness: 0.7, metalness: 0.4,
  });
  const MAT_RED = new THREE.MeshStandardMaterial({
    color: 0xb01c1c, roughness: 0.45, metalness: 0.25,
  });
  const MAT_GREEN = new THREE.MeshStandardMaterial({
    color: 0x1c6b28, roughness: 0.45, metalness: 0.25,
  });
  const MAT_WIRE = new THREE.MeshStandardMaterial({
    color: 0x444444, roughness: 0.85, metalness: 0.5,
  });
  const MAT_GRAY = new THREE.MeshStandardMaterial({
    color: 0x8a8a8a, roughness: 0.55, metalness: 0.5,
  });
  const MAT_GLASS = new THREE.MeshStandardMaterial({
    color: 0xdde8f8, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.55,
  });
  const MAT_DIM = new THREE.LineBasicMaterial({
    color: 0xcc2222, depthTest: false,
  });
  const MAT_LENS_RED = new THREE.MeshStandardMaterial({
    color: 0xd42020,
    emissive: 0x4a0808,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const MAT_LENS_GREEN = new THREE.MeshStandardMaterial({
    color: 0x1c9a38,
    emissive: 0x06280c,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const MAT_KICK = new THREE.MeshStandardMaterial({
    color: 0x9a9a9a, roughness: 0.7, metalness: 0.35,
  });

  /**
   * Round pipe Ø 0.5 m from deck to platform underside.
   * @returns {THREE.Group}
   */
  function buildColumn() {
    const grp = new THREE.Group();
    grp.name = 'column';

    const h = D.column.heightToPlatform;
    const r = D.column.radius;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48), MAT_STEEL);
    mesh.position.y = h / 2;
    grp.add(mesh);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.04, 48), MAT_KICK);
    collar.position.y = 0.02;
    grp.add(collar);

    return grp;
  }

  /**
   * Pipe Ø 0.5 m with radial gussets: 0.9 m base, 2.2 m slope, four U-rungs.
   * @returns {THREE.Group}
   */
  function buildBase() {
    const grp = new THREE.Group();
    grp.name = 'base';

    const cornerAngles = [-Math.PI / 4, -3 * Math.PI / 4, Math.PI / 4, 3 * Math.PI / 4];
    cornerAngles.forEach((yaw) => {
      grp.add(makeCornerGusset(yaw));
    });

    grp.add(makeKickPlate());

    const b = D.base;
    const faceZ = D.column.radius;
    for (let i = 0; i < b.rungCount; i++) {
      const y = b.rungFirstHeight + i * b.rungSpacing;
      grp.add(makeURung(y));
    }

    const loop = makeDLoop();
    loop.position.set(0.08, b.rungFirstHeight + b.rungCount * b.rungSpacing + 0.02, faceZ);
    grp.add(loop);

    grp.add(makeMastHoop(b.rungFirstHeight + b.rungCount * b.rungSpacing + 0.35));

    return grp;
  }

  /**
   * Triangular plate welded radially to the pipe wall.
   * Local +X is radial. Bottom leg 0.9 m, hypotenuse 2.2 m.
   * @param {number} yaw Rotation about Y, radians
   * @returns {THREE.Mesh}
   */
  function makeCornerGusset(yaw) {
    const inner = D.column.radius;
    const base = D.base.gussetBase;
    const h = D.base.gussetHeight;
    const t = D.base.plateThickness;
    const holeR = D.base.drainHoleRadius;
    const inset = D.base.drainHoleInset;

    const shape = new THREE.Shape();
    shape.moveTo(inner, 0);
    shape.lineTo(inner + base, 0);
    shape.lineTo(inner, h);
    shape.closePath();

    const hole = new THREE.Path();
    hole.absarc(inner + base - inset, holeR + 0.03, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 12 });
    geo.translate(0, 0, -t / 2);
    const mesh = new THREE.Mesh(geo, MAT_STEEL);
    mesh.rotation.y = yaw;

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(base + 0.05, 0.05, t + 0.04),
      MAT_KICK
    );
    foot.position.set(inner + base / 2, 0.025, 0);
    mesh.add(foot);

    return mesh;
  }

  /**
   * Grey weld collar around the pipe at deck level.
   * @returns {THREE.Mesh}
   */
  function makeKickPlate() {
    const r = D.column.radius + 0.03;
    const kick = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 48), MAT_KICK);
    kick.position.y = 0.025;
    return kick;
  }

  /**
   * Ring that encircles the pipe above the four rungs.
   * @param {number} y
   * @returns {THREE.Group}
   */
  function makeMastHoop(y) {
    const grp = new THREE.Group();
    const r = D.column.radius;
    const hoopR = r + 0.18;
    const tubeR = 0.018;
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(hoopR, tubeR, 8, 32), MAT_STEEL);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = y;
    grp.add(hoop);

    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 4) + i * (Math.PI / 2);
      const span = hoopR - r;
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, span, 6),
        MAT_GRAY
      );
      strut.rotation.z = Math.PI / 2;
      strut.rotation.y = a;
      strut.position.set(
        Math.cos(a) * (r + span / 2),
        y,
        Math.sin(a) * (r + span / 2)
      );
      grp.add(strut);
    }
    return grp;
  }

  /**
   * U-shaped climbing rung welded to the forward side of the pipe.
   * @param {number} y
   * @returns {THREE.Mesh}
   */
  function makeURung(y) {
    const w = D.base.rungWidth;
    const out = D.base.rungStickOut;
    const barR = D.base.rungBarDia / 2;
    const r = D.column.radius;
    const xLeg = w / 2;
    const zWeld = Math.sqrt(Math.max(0, r * r - xLeg * xLeg));

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-xLeg, y, zWeld),
      new THREE.Vector3(-xLeg, y, r + out * 0.7),
      new THREE.Vector3(0, y, r + out),
      new THREE.Vector3(xLeg, y, r + out * 0.7),
      new THREE.Vector3(xLeg, y, zWeld),
    ]);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 16, barR, 8, false), MAT_DARK);
  }

  /** @returns {THREE.Mesh} */
  function makeDLoop() {
    const barR = D.base.rungBarDia / 2;
    const geo = new THREE.TorusGeometry(0.055, barR, 8, 16, Math.PI);
    const mesh = new THREE.Mesh(geo, MAT_DARK);
    mesh.rotation.y = Math.PI / 2;
    mesh.rotation.z = Math.PI;
    mesh.position.z = D.base.rungStickOut * 0.45;
    return mesh;
  }

  /**
   * Measurement lines matching Screenshot_1 annotations.
   * @returns {THREE.Group}
   */
  function buildDimensions() {
    const grp = new THREE.Group();
    grp.name = 'dimensions';

    const r = D.column.radius;
    const inner = r;
    const base = D.base.gussetBase;
    const h = D.base.gussetHeight;
    const k = Math.SQRT1_2;
    const zFace = r + 0.04;

    addDim(grp, new THREE.Vector3(-r, 0.05, zFace), new THREE.Vector3(r, 0.05, zFace), '0.5m');
    addDim(grp, new THREE.Vector3(-r, h, zFace), new THREE.Vector3(r, h, zFace), '0.5m');

    const portInner = new THREE.Vector3(-inner * k, 0.05, inner * k);
    const portOuter = new THREE.Vector3(-(inner + base) * k, 0.05, (inner + base) * k);
    const stbdInner = new THREE.Vector3(inner * k, 0.05, inner * k);
    const stbdOuter = new THREE.Vector3((inner + base) * k, 0.05, (inner + base) * k);
    addDim(grp, portOuter, portInner, '0.9m');
    addDim(grp, stbdInner, stbdOuter, '0.9m');

    addDim(
      grp,
      new THREE.Vector3(-(inner + base) * k, 0, (inner + base) * k),
      new THREE.Vector3(-inner * k, h, inner * k),
      '2.2m'
    );
    addDim(
      grp,
      new THREE.Vector3((inner + base) * k, 0, (inner + base) * k),
      new THREE.Vector3(inner * k, h, inner * k),
      '2.2m'
    );

    return grp;
  }

  /**
   * @param {THREE.Group} grp
   * @param {THREE.Vector3} a
   * @param {THREE.Vector3} b
   * @param {string} label
   */
  function addDim(grp, a, b, label) {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    grp.add(new THREE.Line(geo, MAT_DIM));

    const tickLen = 0.06;
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    dir.normalize();
    const side = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
    if (side.lengthSq() < 0.01) side.set(0, 0, 1);

    [[a, 1], [b, 1]].forEach(([p]) => {
      const t0 = new THREE.Vector3().copy(p).addScaledVector(side, tickLen);
      const t1 = new THREE.Vector3().copy(p).addScaledVector(side, -tickLen);
      grp.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([t0, t1]),
        MAT_DIM
      ));
    });

    const sprite = makeLabel(label);
    sprite.position.copy(a).add(b).multiplyScalar(0.5);
    sprite.position.addScaledVector(side, 0.14);
    const scale = Math.max(0.45, Math.min(0.9, len * 0.45));
    sprite.scale.set(scale, scale * 0.28, 1);
    grp.add(sprite);
  }

  /**
   * @param {string} text
   * @returns {THREE.Sprite}
   */
  function makeLabel(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 256, 64);
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeText(text, 128, 32);
    ctx.fillStyle = '#cc2222';
    ctx.fillText(text, 128, 32);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
    return new THREE.Sprite(mat);
  }

  /**
   * Four single lanterns per side: two C-brackets on port (red) and two
   * on starboard (green). Each bracket holds two lanterns.
   * @returns {THREE.Group}
   */
  function buildSignalLights() {
    const grp = new THREE.Group();
    grp.name = 'signalLights';
    const sl = D.signalLights;

    sl.pairYs.forEach((y) => {
      [-1, 1].forEach((side) => {
        grp.add(makeCLightBracket(side, y));
      });
    });

    return grp;
  }

  /**
   * Horizontal torus centred on the column.
   * @param {number} y
   * @param {number} radius
   * @param {number} tube
   * @returns {THREE.Mesh}
   */
  function makeRing(y, radius, tube) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 32), MAT_STEEL);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = y;
    return hoop;
  }

  /**
   * Forward U-hoop welded to the trunk (front elements on the photos).
   * @param {number} y
   * @param {number} width
   * @param {number} out
   * @param {number} tube
   * @returns {THREE.Mesh}
   */
  function makeFrontUHoop(y, width, out, tube) {
    const r = D.column.radius;
    const half = width / 2;
    const zWeld = Math.sqrt(Math.max(0, r * r - half * half));
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-half, y, zWeld),
      new THREE.Vector3(-half * 0.72, y, r + out * 0.55),
      new THREE.Vector3(0, y, r + out),
      new THREE.Vector3(half * 0.72, y, r + out * 0.55),
      new THREE.Vector3(half, y, zWeld),
    ]);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 24, tube, 8, false), MAT_STEEL);
  }

  /**
   * Two forward U-rails joined by verticals — light cages (elements 2 and 3).
   * @param {number} y
   * @param {number} width
   * @param {number} out
   * @param {number} tube
   * @param {number} gap
   * @returns {THREE.Group}
   */
  function makeFrontDoubleCage(y, width, out, tube, gap) {
    const grp = new THREE.Group();
    grp.add(makeFrontUHoop(y - gap / 2, width, out, tube));
    grp.add(makeFrontUHoop(y + gap / 2, width, out, tube));
    const r = D.column.radius;
    const z = r + out * 0.82;
    [-width * 0.32, width * 0.32].forEach((x) => {
      grp.add(pipeBetween(
        new THREE.Vector3(x, y - gap / 2, z),
        new THREE.Vector3(x, y + gap / 2, z),
        tube,
        MAT_STEEL
      ));
    });
    return grp;
  }

  /**
   * Flanged spool on the forward point of the lowest U-hoop (element 1).
   * @param {number} y
   * @param {number} out
   * @returns {THREE.Group}
   */
  function makeForwardSpool(y, out) {
    const grp = new THREE.Group();
    const r = D.column.radius;
    const z = r + out;
    const postH = 0.16;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, postH, 12), MAT_STEEL);
    post.position.set(0, y, z);
    grp.add(post);
    [postH / 2, -postH / 2].forEach((dy) => {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 16), MAT_STEEL);
      flange.position.set(0, y + dy, z);
      grp.add(flange);
    });
    grp.add(pipeBetween(
      new THREE.Vector3(0, y + 0.06, r),
      new THREE.Vector3(0, y, z),
      0.012,
      MAT_STEEL
    ));
    return grp;
  }

  /**
   * C-bracket from the annotated photo: one stem off the mast wall,
   * a vertical spine, two short outer arms, a lantern on each arm.
   *
   *   mast ════ stem ══╤══ arm ─ lantern
   *                    │
   *                    ╧══ arm ─ lantern
   *
   * @param {number} side −1 port, +1 starboard
   * @param {number} yMid stem height / pair centre
   * @returns {THREE.Group}
   */
  function makeCLightBracket(side, yMid) {
    const grp = new THREE.Group();
    const sl = D.signalLights;
    const tube = sl.braceTube / 2;
    const yLow = yMid - sl.lanternPairSpan / 2;
    const yHigh = yMid + sl.lanternPairSpan / 2;
    const xWall = side * D.column.radius;
    const xSpine = side * (D.column.radius + sl.stemLen);
    const xTip = side * (D.column.radius + sl.stemLen + sl.armLen);
    const lens = side < 0 ? MAT_LENS_RED : MAT_LENS_GREEN;

    /* Stem: column wall → mid of the vertical spine (slightly rising). */
    grp.add(pipeBetween(
      new THREE.Vector3(xWall, yMid - 0.03, 0),
      new THREE.Vector3(xSpine, yMid, 0),
      tube,
      MAT_GRAY
    ));

    /* Vertical spine spanning both lantern heights. */
    grp.add(pipeBetween(
      new THREE.Vector3(xSpine, yLow, 0),
      new THREE.Vector3(xSpine, yHigh, 0),
      tube,
      MAT_GRAY
    ));

    /* Two short outer arms + shelf + single lantern on each. */
    [yLow, yHigh].forEach((yArm) => {
      grp.add(pipeBetween(
        new THREE.Vector3(xSpine, yArm, 0),
        new THREE.Vector3(xTip, yArm, 0),
        tube,
        MAT_GRAY
      ));

      const shelf = new THREE.Mesh(
        new THREE.BoxGeometry(sl.shelfLen, sl.shelfThick, sl.shelfDepth),
        MAT_DARK
      );
      shelf.position.set(xTip, yArm + sl.shelfThick / 2, 0);
      grp.add(shelf);

      const lantern = buildLantern(lens);
      lantern.position.set(xTip, yArm + sl.shelfThick + sl.lanternHeight / 2, 0);
      grp.add(lantern);
    });

    return grp;
  }

  /**
   * Single-tier 360° navigation lantern per the field photos:
   *   - dark base plate (bottom, slightly wider than the lens)
   *   - ribbed coloured lens cylinder (Fresnel-style)
   *   - dark cap plate (top, matches base)
   *   - small D-handle on the cap
   * Lantern is centred vertically on its own local origin.
   * @param {THREE.Material} lensMat
   * @returns {THREE.Group}
   */
  function buildLantern(lensMat) {
    const sl = D.signalLights;
    const grp = new THREE.Group();
    const lensR = sl.lanternDia / 2;
    const plateR = lensR * 1.18;
    const plateH = 0.018;
    const lensH = sl.lanternHeight - 2 * plateH;
    const halfH = sl.lanternHeight / 2;

    /* Base plate */
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(plateR, plateR, plateH, SEG),
      MAT_DARK
    );
    base.position.y = -halfH + plateH / 2;
    grp.add(base);

    /* Cap plate */
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(plateR, plateR, plateH, SEG),
      MAT_DARK
    );
    cap.position.y = halfH - plateH / 2;
    grp.add(cap);

    /* Lens body */
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(lensR, lensR, lensH, SEG),
      lensMat
    );
    grp.add(lens);

    /* Horizontal Fresnel ribs */
    const nRibs = 5;
    for (let i = 0; i < nRibs; i++) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(lensR + 0.002, 0.003, 6, 24),
        lensMat
      );
      rib.rotation.x = Math.PI / 2;
      rib.position.y = -lensH / 2 + (i + 0.5) * (lensH / nRibs);
      grp.add(rib);
    }

    /* D-handle on the cap */
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(lensR * 0.28, 0.004, 6, 12, Math.PI),
      MAT_DARK
    );
    handle.position.y = halfH + plateH / 2;
    grp.add(handle);

    return grp;
  }

  /**
   * Aft ladder and safety cage, both centred on the column (X = 0).
   * Hoops are concentric with the trunk; V-struts meet the pipe wall.
   * Rungs start 0.20 m above deck.
   * @returns {THREE.Group}
   */
  function buildCageLadder() {
    const grp = new THREE.Group();
    grp.name = 'cageLadder';
    const cl = D.cageLadder;
    const r = D.column.radius;
    const hoopR = cl.hoopRadius;
    const halfW = cl.width / 2;
    const z0 = -Math.sqrt(Math.max(1e-6, hoopR * hoopR - halfW * halfW));
    const h = cl.endHeight - cl.startHeight;
    const railXs = [-halfW, halfW];

    railXs.forEach((x) => {
      const rail = new THREE.Mesh(
        new THREE.CylinderGeometry(cl.barDia / 2, cl.barDia / 2, h, 8),
        MAT_STEEL
      );
      rail.position.set(x, cl.startHeight + h / 2, z0);
      grp.add(rail);
    });

    const nRungs = Math.floor(h / cl.rungSpacing);
    for (let i = 0; i <= nRungs; i++) {
      const y = cl.startHeight + i * cl.rungSpacing;
      if (y > cl.endHeight + 0.01) {
        break;
      }
      grp.add(pipeBetween(
        new THREE.Vector3(railXs[0], y, z0),
        new THREE.Vector3(railXs[1], y, z0),
        cl.barDia / 2,
        MAT_STEEL
      ));
    }

    cl.strutYs.forEach((y) => {
      railXs.forEach((x) => {
        const onWall = pointOnCylinder(x, z0, r);
        grp.add(pipeBetween(
          new THREE.Vector3(onWall.x, y, onWall.z),
          new THREE.Vector3(x, y, z0),
          cl.barDia * 0.7,
          MAT_STEEL
        ));
      });
    });

    const nHoops = Math.max(1, Math.floor((cl.endHeight - cl.cageStart) / cl.hoopSpacing));
    for (let i = 0; i <= nHoops; i++) {
      const y = cl.cageStart + i * cl.hoopSpacing;
      if (y > cl.endHeight + 0.01) {
        break;
      }
      grp.add(makeCenteredAftHoop(y, hoopR, cl.barDia / 2, cl.hoopHalfArc));
    }

    const cageH = cl.endHeight - cl.cageStart;
    cl.verticalBarAngles.forEach((ang) => {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(cl.barDia / 2, cl.barDia / 2, cageH, 6),
        MAT_STEEL
      );
      bar.position.set(
        Math.sin(ang) * hoopR,
        cl.cageStart + cageH / 2,
        -Math.cos(ang) * hoopR
      );
      grp.add(bar);
    });

    return grp;
  }

  /**
   * Circular-arc hoop centred on the column, bulge to aft (−Z).
   * @param {number} y
   * @param {number} hoopR
   * @param {number} tubeR
   * @param {number} halfArc
   * @returns {THREE.Mesh}
   */
  function makeCenteredAftHoop(y, hoopR, tubeR, halfArc) {
    const pts = [];
    const n = 32;
    for (let i = 0; i <= n; i++) {
      const a = -halfArc + (2 * halfArc * i) / n;
      pts.push(new THREE.Vector3(Math.sin(a) * hoopR, y, -Math.cos(a) * hoopR));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.Mesh(new THREE.TubeGeometry(curve, n, tubeR, 8, false), MAT_STEEL);
  }

  /**
   * Point on the column wall facing (x, z).
   * @param {number} x
   * @param {number} z
   * @param {number} radius
   * @returns {{x: number, z: number}}
   */
  function pointOnCylinder(x, z, radius) {
    const len = Math.hypot(x, z);
    if (len < 1e-6) {
      return { x: 0, z: -radius };
    }
    return { x: radius * x / len, z: radius * z / len };
  }

  /**
   * Build the platform rim outline (X, Z) from annotated plan dimensions.
   * Chamfer length 3.6 m fixes bow/stern Z; wing tip uses a 0.3 m horizontal
   * step at X = halfWidth − wingFlat before the 0.3 m vertical wing side.
   * @returns {number[][]} closed CCW polygon [[x,z], …]
   */
  function buildPlatformOutline() {
    const p = D.platform;
    const halfBow = p.bowFlat / 2;
    const halfStern = p.sternFlat / 2;
    const halfWing = p.wingFlat / 2;
    const xOut = p.halfWidth;
    const xIn = xOut - p.wingFlat;
    const cl = p.chamferLen;

    const dzBow = Math.sqrt(Math.max(0, cl * cl - (xIn - halfBow) ** 2));
    const dzStern = Math.sqrt(Math.max(0, cl * cl - (xIn - halfStern) ** 2));
    const zBow = halfWing + dzBow;
    const zStern = -halfWing - dzStern;

    return [
      [+halfBow, zBow],
      [xIn, +halfWing],
      [xOut, +halfWing],
      [xOut, -halfWing],
      [xIn, -halfWing],
      [+halfStern, zStern],
      [-halfStern, zStern],
      [-xIn, -halfWing],
      [-xOut, -halfWing],
      [-xOut, +halfWing],
      [-xIn, +halfWing],
      [-halfBow, zBow],
      [+halfBow, zBow],
    ];
  }

  /**
   * Octagonal platform (viewed from below / plan).
   *
   * World-plan geometry (X = starboard+, Z = forward+):
   *   beam 8 m; bow flat 0.3 m; stern flat 0.5 m; wing flats 0.3 m;
   *   chamfers 3.6 m (see buildPlatformOutline).
   *
   * @returns {THREE.Group}
   */
  function buildPlatform() {
    const grp = new THREE.Group();
    grp.name = 'platform';
    const p = D.platform;
    const y = D.column.heightToPlatform;
    const outline = buildPlatformOutline();

    /* Deck plate — Shape uses (X, Y-of-shape); after rotateX(-π/2)
       the shape's Y maps to world −Z, so bow (+Z) needs shape Y = −Z. */
    const shape = new THREE.Shape();
    outline.forEach(([sx, sz], i) => {
      const py = -sz;
      if (i === 0) {
        shape.moveTo(sx, py);
      } else {
        shape.lineTo(sx, py);
      }
    });

    const deckGeo = new THREE.ExtrudeGeometry(shape, {
      depth: p.thickness,
      bevelEnabled: false,
    });
    deckGeo.rotateX(-Math.PI / 2);
    const deck = new THREE.Mesh(deckGeo, MAT_STEEL);
    deck.position.y = y;
    grp.add(deck);

    /* Railing height from platform deck top. */
    const rimY = y + p.thickness;
    buildRailing(grp, outline, rimY, p.railingHeight, p.railingDia / 2);

    /* Inverted-truss ribs from below the mast axis to each corner. */
    const apexY = y - p.undersupportDrop;
    for (let i = 0; i < outline.length - 1; i++) {
      const [ox, oz] = outline[i];
      grp.add(makeUnderRib(0, apexY, 0, ox, y, oz));
    }

    return grp;
  }

  /**
   * Triangular plate from the column up to the platform edge.
   * @param {number} x0
   * @param {number} y0
   * @param {number} z0
   * @param {number} x1
   * @param {number} y1
   * @param {number} z1
   * @returns {THREE.Mesh}
   */
  function makeUnderRib(x0, y0, z0, x1, y1, z1) {
    const shape = new THREE.Shape();
    const span = Math.sqrt(x1 * x1 + z1 * z1);
    shape.moveTo(0, 0);
    shape.lineTo(span, y1 - y0);
    shape.lineTo(0, y1 - y0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false });
    geo.translate(0, 0, -0.006);
    const mesh = new THREE.Mesh(geo, MAT_STEEL);
    mesh.position.set(x0, y0, z0);
    mesh.rotation.y = -Math.atan2(z1, x1);
    return mesh;
  }

  /**
   * @param {THREE.Group} grp
   * @param {number[][]} pts
   * @param {number} y
   * @param {number} height
   * @param {number} radius
   */
  function buildRailing(grp, pts, y, height, radius) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, height, 8),
        MAT_STEEL
      );
      post.position.set(a[0], y + height / 2, a[1]);
      grp.add(post);

      [0.5, 1.0].forEach((frac) => {
        grp.add(pipeBetween(
          new THREE.Vector3(a[0], y + height * frac, a[1]),
          new THREE.Vector3(b[0], y + height * frac, b[1]),
          radius, MAT_STEEL
        ));
      });
    }
  }

  /**
   * S-band (port, 1.9 m) and X-band (starboard, 2.1 m) on the platform.
   * Heights are from the platform deck, matching the annotated photos.
   * @returns {THREE.Group}
   */
  function buildRadars() {
    const grp = new THREE.Group();
    grp.name = 'radars';
    const deckY = D.column.heightToPlatform + D.platform.thickness;
    grp.add(buildSBand(deckY));
    grp.add(buildXBand(deckY));
    return grp;
  }

  /**
   * @param {number} deckY
   * @returns {THREE.Group}
   */
  function buildSBand(deckY) {
    const grp = new THREE.Group();
    const r = D.radars.sBand;
    const x = r.offsetX;
    const pedestalH = r.totalHeight - r.housingH - r.scannerHeight;

    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(0.50, pedestalH, 0.40),
      MAT_STEEL
    );
    ped.position.set(x, deckY + pedestalH / 2, 0);
    grp.add(ped);

    [-1, 1, 0].forEach((s) => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(0.012, pedestalH, 0.35), MAT_STEEL);
      if (s === 0) {
        g.rotation.y = Math.PI / 2;
        g.geometry = new THREE.BoxGeometry(0.012, pedestalH, 0.45);
      }
      g.position.set(x + (s === 0 ? 0 : s * 0.22), deckY + pedestalH / 2, 0);
      grp.add(g);
    });

    const house = new THREE.Mesh(
      new THREE.BoxGeometry(r.housingW, r.housingH, r.housingD),
      MAT_GRAY
    );
    house.position.set(x, deckY + pedestalH + r.housingH / 2, 0);
    grp.add(house);

    for (let i = 0; i < 7; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(r.housingW + 0.03, r.housingH * 0.75, 0.012), MAT_GRAY);
      fin.position.set(x, deckY + pedestalH + r.housingH / 2, (i - 3) * 0.05);
      grp.add(fin);
    }

    const scan = new THREE.Mesh(
      new THREE.BoxGeometry(r.scannerLength, r.scannerHeight, r.scannerDepth),
      MAT_GRAY
    );
    scan.position.set(x, deckY + r.totalHeight - r.scannerHeight / 2, 0);
    grp.add(scan);
    return grp;
  }

  /**
   * @param {number} deckY
   * @returns {THREE.Group}
   */
  function buildXBand(deckY) {
    const grp = new THREE.Group();
    const r = D.radars.xBand;
    const x = r.offsetX;
    const postH = r.totalHeight * 0.62;
    const braceJoinY = deckY + postH * 0.55;

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(r.postDia / 2, r.postDia / 2, postH, SEG),
      MAT_STEEL
    );
    post.position.set(x, deckY + postH / 2, 0);
    grp.add(post);

    const braceR = r.postDia * 0.35;
    const braceSpan = 0.55;
    [[1, 0], [-0.5, 0.87], [-0.5, -0.87]].forEach(([dx, dz]) => {
      grp.add(pipeBetween(
        new THREE.Vector3(x + dx * braceSpan, deckY, dz * braceSpan),
        new THREE.Vector3(x, braceJoinY, 0),
        braceR, MAT_STEEL
      ));
    });

    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, r.postDia / 2, r.totalHeight - postH - r.scannerHeight, SEG),
      MAT_GRAY
    );
    head.position.set(x, deckY + postH + (r.totalHeight - postH - r.scannerHeight) / 2, 0);
    grp.add(head);

    const scan = new THREE.Mesh(
      new THREE.BoxGeometry(r.scannerLength, r.scannerHeight, r.scannerDepth),
      MAT_GRAY
    );
    scan.position.set(x, deckY + r.totalHeight - r.scannerHeight / 2, 0);
    grp.add(scan);
    return grp;
  }

  /**
   * Triangular lattice on the platform: 1 m base, 3 m height.
   * @returns {THREE.Group}
   */
  function buildTopLattice() {
    const grp = new THREE.Group();
    grp.name = 'topLattice';
    const L = D.lattice;
    const y0 = D.column.heightToPlatform + D.platform.thickness;
    const side = L.baseSide;
    const hgt = Math.sqrt(3) / 2 * side;
    const feet = [
      new THREE.Vector3(0, y0, hgt * 2 / 3),
      new THREE.Vector3(-side / 2, y0, -hgt / 3),
      new THREE.Vector3(side / 2, y0, -hgt / 3),
    ];
    const topScale = 0.35;
    const topY = y0 + L.height;
    const tops = feet.map((f) => new THREE.Vector3(f.x * topScale, topY, f.z * topScale));

    feet.forEach((f, i) => {
      grp.add(pipeBetween(f, tops[i], L.legDia / 2, MAT_STEEL));
    });

    const levels = 5;
    for (let lv = 0; lv <= levels; lv++) {
      const t = lv / levels;
      const ring = feet.map((f, i) => new THREE.Vector3().lerpVectors(f, tops[i], t));
      for (let i = 0; i < 3; i++) {
        grp.add(pipeBetween(ring[i], ring[(i + 1) % 3], L.rungDia / 2, MAT_STEEL));
      }
    }

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.04, L.height, 8),
      MAT_STEEL
    );
    pole.position.y = y0 + L.height / 2;
    grp.add(pole);

    const light = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.28, SEG), MAT_GLASS);
    light.position.y = topY + 0.18;
    grp.add(light);

    return grp;
  }

  /**
   * Foghorn assembly under the forward platform edge:
   *   – horizontal T-cross tube spanning port ↔ starboard
   *   – two red tifon flares hanging on short pendants, mouths forward
   * All geometry taken from D.foghorn (crossY / crossZ / crossLen / …).
   *
   * @returns {THREE.Group}
   */
  function buildFoghorn() {
    const grp = new THREE.Group();
    grp.name = 'foghorn';
    const f = D.foghorn;
    const y = f.crossY;
    const z = f.crossZ;

    /* Horizontal T-cross bar (port-stbd). */
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(f.crossDia / 2, f.crossDia / 2, f.crossLen, 16),
      MAT_STEEL
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, y, z);
    grp.add(bar);

    /* Two red tifon bells with a short vertical pendant. */
    [-f.pairSpacing / 2, +f.pairSpacing / 2].forEach((x) => {
      grp.add(pipeBetween(
        new THREE.Vector3(x, y, z),
        new THREE.Vector3(x, y - f.dropBelow, z),
        0.014,
        MAT_STEEL
      ));

      const bell = new THREE.Mesh(
        new THREE.CylinderGeometry(f.bellDia / 2, f.bellThroat / 2, f.bellLength, 20),
        MAT_RED
      );
      bell.rotation.x = -Math.PI / 2;
      bell.position.set(x, y - f.dropBelow, z + f.bellLength / 2);
      grp.add(bell);
    });

    return grp;
  }

  /**
   * Stay wires from platform tips to deck, scaled from 8 m platform.
   * @returns {THREE.Group}
   */
  function buildStayWires() {
    const grp = new THREE.Group();
    grp.name = 'stayWires';
    const y = D.column.heightToPlatform;
    const hw = D.platform.halfWidth;
    const zW = D.platform.wingFlat / 2;
    const anchors = [
      [hw, zW], [hw, -zW], [-hw, zW], [-hw, -zW],
    ];
    const deck = 1.35;
    anchors.forEach(([ax, az]) => {
      grp.add(pipeBetween(
        new THREE.Vector3(ax * 0.15, y, az * 0.15),
        new THREE.Vector3(ax * deck, 0, az * deck),
        D.stayWires.diameter / 2,
        MAT_WIRE
      ));
    });
    return grp;
  }

  /**
   * @param {THREE.Vector3} a
   * @param {THREE.Vector3} b
   * @param {number} radius
   * @param {THREE.Material} mat
   * @returns {THREE.Mesh}
   */
  function pipeBetween(a, b, radius, mat) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return mesh;
  }

  /**
   * @returns {THREE.Group}
   */
  function build() {
    const mast = new THREE.Group();
    mast.name = 'MainMast';
    mast.add(buildColumn());
    mast.add(buildBase());
    const dims = buildDimensions();
    dims.visible = false;
    mast.add(dims);
    mast.add(buildSignalLights());
    mast.add(buildCageLadder());

    mast.add(buildPlatform());

    const later = [
      buildRadars(),
      buildTopLattice(),
      buildFoghorn(),
      buildStayWires(),
    ];
    later.forEach((g) => {
      g.visible = false;
      mast.add(g);
    });
    return mast;
  }

  /**
   * @param {THREE.Group} group
   * @returns {THREE.LineSegments[]}
   */
  function collectEdges(group) {
    const edges = [];
    group.traverse((child) => {
      if (child.isMesh) {
        const line = new THREE.LineSegments(
          new THREE.EdgesGeometry(child.geometry),
          new THREE.LineBasicMaterial({ color: 0x000000 })
        );
        line.applyMatrix4(child.matrixWorld);
        edges.push(line);
      }
    });
    return edges;
  }

  return { build, collectEdges, MAT_STEEL, MAT_DARK };
})();
