import * as THREE from 'three';

// World-space generation makes every neighborhood stable as the camera travels.
const mod = (n: number, d: number) => ((n % d) + d) % d;
function seed(x: number, z: number) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}

export function createTown(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0xe7f0dc, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff8e9, 0x9daf96, 2.2));
  const sun = new THREE.DirectionalLight(0xfff6e6, 2.1);
  sun.position.set(15, 30, 20);
  scene.add(sun);
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  const ground = new THREE.Group();
  scene.add(ground);
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const sphereGeometry = new THREE.SphereGeometry(1, 8, 6);
  const coneGeometry = new THREE.ConeGeometry(1, 1, 4);
  const hoopGeometry = new THREE.TorusGeometry(0.45, 0.07, 6, 12);
  const logoRimGeometry = new THREE.RingGeometry(0.91, 1.04, 32);
  const gableGeometry = new THREE.BufferGeometry();
  gableGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0, 1, -0.5, 0, 1, 0.5, 0.5, 0, -0.5,
        0.5, 0, 0.5, 0, 1, -0.5, 0.5, 0, 0.5, 0, 1, 0.5, 0, 1, -0.5, -0.5, 0, 0.5, 0, 1, 0.5, 0.5,
        0, 0.5, 0.5, 0, -0.5, 0, 1, -0.5, -0.5, 0, -0.5,
      ],
      3,
    ),
  );
  gableGeometry.computeVertexNormals();
  const materials = new Map<string, THREE.MeshLambertMaterial>();
  const material = (color: string) => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshLambertMaterial({ color }));
    return materials.get(color)!;
  };
  const addBox = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
  ) => {
    const mesh = new THREE.Mesh(boxGeometry, material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  };
  const addRound = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
  ) => {
    const mesh = new THREE.Mesh(sphereGeometry, material(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, w);
    parent.add(mesh);
  };
  const addTree = (parent: THREE.Object3D, x: number, z: number, variation: number) => {
    const h = 0.95 + (variation % 4) * 0.12;
    addBox(parent, x, h / 2, z, 0.16, h, 0.16, '#8d785d');
    const greens = ['#83b871', '#95c87c', '#72aa77', '#a7ce81'];
    if (variation % 4 === 0) {
      const crown = new THREE.Mesh(coneGeometry, material(greens[variation % greens.length]));
      crown.position.set(x, h + 0.55, z);
      crown.rotation.y = Math.PI / 4;
      crown.scale.set(0.72, 1.35, 0.72);
      parent.add(crown);
    } else {
      addRound(parent, x, h + 0.42, z, 0.52, 0.55, greens[variation % greens.length]);
      addRound(
        parent,
        x - 0.25,
        h + 0.35,
        z + 0.08,
        0.32,
        0.38,
        greens[(variation + 1) % greens.length],
      );
    }
  };
  const addPerson = (parent: THREE.Object3D, x: number, z: number, value: number) => {
    const coats = ['#e8a36f', '#6e9c8c', '#90b4c2', '#db8a7b'];
    addBox(parent, x, 0.22, z, 0.14, 0.26, 0.12, coats[value % coats.length]);
    addRound(parent, x, 0.43, z, 0.09, 0.1, '#e6b792');
  };
  const addDog = (parent: THREE.Object3D, x: number, z: number, value: number) => {
    const color = value % 2 ? '#fff3dd' : '#c89264';
    addBox(parent, x, 0.15, z, 0.34, 0.19, 0.18, color);
    addRound(parent, x + 0.19, 0.23, z, 0.11, 0.11, color);
    addBox(parent, x - 0.1, 0.04, z - 0.05, 0.05, 0.12, 0.05, '#9e7759');
    addBox(parent, x + 0.1, 0.04, z + 0.05, 0.05, 0.12, 0.05, '#9e7759');
  };
  const addBuilding = (
    parent: THREE.Object3D,
    value: number,
    kind: 'home' | 'store' | 'academy' | 'boarding' | 'corner',
  ) => {
    const main = kind === 'store';
    const special = kind !== 'home';
    const colors = ['#f7ead1', '#e8bfae', '#d7e4ce', '#f2d6ba', '#c9dfe6', '#e8cabb', '#e6dec2'];
    const roofs = ['#719583', '#d17d5e', '#6597a5', '#bf9c74', '#7b9474', '#b490a6'];
    const body = main ? '#f9ead2' : colors[value % colors.length];
    const roof = main ? '#5d8b77' : roofs[(value >>> 4) % roofs.length];
    const w = main ? 5.0 : special ? 3.7 : 2.1 + (value % 22) / 18;
    const d = main ? 4.2 : special ? 3.2 : 2.1 + ((value >>> 5) % 22) / 22;
    const h = main ? 4.6 : special ? 3.0 : 1.4 + ((value >>> 9) % 30) / 12;
    addBox(parent, 0, h / 2 + 0.11, 0, w, h, d, body);
    addBox(parent, 0, 0.13, 0, w + 0.3, 0.25, d + 0.3, '#eee6d7');
    addBox(parent, 0, h + 0.18, 0, w + 0.25, 0.22, d + 0.25, roof);
    if (!special && value % 3 === 0) {
      const roofMaterial = material(roof);
      roofMaterial.side = THREE.DoubleSide;
      const cap = new THREE.Mesh(gableGeometry, roofMaterial);
      cap.position.set(0, h + 0.22, 0);
      cap.scale.set(w + 0.35, 1.05 + (value % 5) * 0.12, d + 0.35);
      parent.add(cap);
      addBox(parent, w * 0.25, h + 0.84, -d * 0.18, 0.28, 0.7, 0.28, '#d8c5ac');
    } else if (value % 3 === 1 && !main) {
      addBox(parent, 0.4, h + 0.35, -0.2, w * 0.35, 0.22, d * 0.3, '#b8d4a7');
      addRound(parent, 0.35, h + 0.62, -0.2, 0.25, 0.3, '#89b97c');
    } else {
      addBox(parent, -w * 0.2, h + 0.35, -d * 0.15, 0.5, 0.25, 0.45, '#e3dacb');
    }
    if (main) {
      // The flagship has its own facade, entrance, cornice, and roof crown.
      addBox(parent, 0, h + 0.35, 0, w * 0.88, 0.17, d * 0.88, '#e7d9c1');
      addBox(parent, 0, h + 0.62, -0.15, 1.5, 0.42, 1.25, '#f4e8d0');
      addBox(parent, 0, h + 0.88, -0.15, 1.65, 0.12, 1.35, '#5d8b77');
      for (const side of [-1, 1]) {
        addBox(parent, side * w * 0.38, h * 0.5, d / 2 + 0.07, 0.14, h * 0.85, 0.16, '#fff4e2');
        addBox(parent, side * 0.45, 0.68, d / 2 + 0.13, 0.08, 1.25, 0.1, '#e8d9c2');
      }
      addBox(parent, 0, 0.12, d / 2 + 0.42, 1.55, 0.17, 0.65, '#dfd3bf');
      addBox(parent, 0, 0.22, d / 2 + 0.28, 1.15, 0.16, 0.4, '#f8eddb');
    }
    if (kind === 'academy') {
      addBox(parent, 0, h + 0.7, -0.4, 1.0, 1.0, 1.0, '#f5edda');
      const cap = new THREE.Mesh(coneGeometry, material('#729886'));
      cap.position.set(0, h + 1.45, -0.4);
      cap.rotation.y = Math.PI / 4;
      cap.scale.set(0.85, 0.6, 0.85);
      parent.add(cap);
    } else if (kind === 'boarding') {
      addBox(parent, 0, h * 0.48, d / 2 + 0.16, w * 0.72, 0.12, 0.36, '#e9dfcc');
      addBox(parent, -w * 0.35, h * 0.68, d / 2 + 0.34, 0.08, 0.6, 0.08, '#748d78');
      addBox(parent, w * 0.35, h * 0.68, d / 2 + 0.34, 0.08, 0.6, 0.08, '#748d78');
      addDog(parent, 1.65, 2.25, value);
    }
    if (!special && value % 5 === 0) {
      addBox(parent, w * 0.36, h * 0.27, -d * 0.25, w * 0.48, h * 0.5, d * 0.7, body);
      addBox(parent, w * 0.36, h * 0.54, -d * 0.25, w * 0.52, 0.16, d * 0.74, roof);
    }
    if (!special && h > 2.5 && value % 4 === 1) {
      addBox(parent, 0, h * 0.43, d / 2 + 0.12, w * 0.52, 0.1, 0.35, '#eee3d0');
      addBox(parent, 0, h * 0.55, d / 2 + 0.28, w * 0.52, 0.07, 0.06, '#749685');
    }
    const windowColor = '#a5c9ca';
    const count = main ? 3 : 2;
    for (let n = 0; n < count; n++) {
      const wx = ((n + 0.5) / count - 0.5) * (w - 0.45);
      if (!main || n !== 1) {
        addBox(parent, wx, h * 0.65 + 0.15, d / 2 + 0.02, 0.48, 0.68, 0.05, windowColor);
        addBox(parent, wx, h * 0.65 + 0.15, d / 2 + 0.05, 0.04, 0.68, 0.04, '#f7f3e7');
      }
      if (h > 2.5) addBox(parent, wx, h * 0.34 + 0.1, d / 2 + 0.02, 0.48, 0.55, 0.05, windowColor);
    }
    for (let n = 0; n < 2; n++) {
      const wz = (n ? 0.25 : -0.25) * d;
      addBox(parent, w / 2 + 0.02, h * 0.62, wz, 0.05, 0.65, 0.45, windowColor);
    }
    addBox(parent, 0, 0.66, d / 2 + 0.06, 0.55, 1.1, 0.1, '#5c8d7a');
    if (value % 2 === 0 && !main) {
      addBox(parent, w * 0.3, 0.48, d / 2 + 0.09, 0.38, 0.16, 0.18, '#b99173');
      addRound(parent, w * 0.3, 0.62, d / 2 + 0.09, 0.18, 0.1, '#dd9c92');
    }
    if (special || value % 11 === 0) {
      addBox(parent, 0, 1.38, d / 2 + 0.2, w * 0.6, 0.16, 0.55, main ? '#6c9b83' : '#e6af92');
      for (let n = -2; n <= 2; n += 2)
        addBox(parent, n * w * 0.1, 1.47, d / 2 + 0.22, w * 0.09, 0.04, 0.55, '#fff8e9');
    }
    addBox(parent, -w * 0.38, 0.27, d / 2 + 0.28, 0.42, 0.32, 0.3, '#b9906e');
    addRound(parent, -w * 0.38, 0.51, d / 2 + 0.28, 0.24, 0.2, '#92bc84');
    return { w, d, h };
  };
  const addPark = (parent: THREE.Object3D, value: number, training = false, play = false) => {
    addBox(parent, 0, 0.11, 0, 5.1, 0.2, 5.1, '#b4d99a');
    addTree(parent, -1.65, -1.5 + (value % 3) * 0.25, value);
    if (value % 4 !== 0) addTree(parent, 1.65, -1.4, value >>> 3);
    if (value % 5 === 0) addTree(parent, 1.65, 1.4, value >>> 6);
    if (play) {
      const hoop = new THREE.Mesh(hoopGeometry, material('#dc8a76'));
      hoop.position.set(0.2, 0.65, -0.2);
      parent.add(hoop);
      addBox(parent, 0.2, 0.12, -0.2, 1.1, 0.12, 0.35, '#e9c47e');
      addDog(parent, -0.7, 1.0, value);
      addRound(parent, 0.2, 0.1, 1.15, 0.12, 0.12, '#e8a96c');
    } else if (training) {
      addBox(parent, 0, 0.21, 0, 1.3, 0.35, 0.45, '#eabf75');
      addBox(parent, 0, 0.51, 0, 1.2, 0.12, 0.52, '#84afba');
      addBox(parent, 1.25, 0.6, -0.4, 0.12, 1.2, 0.12, '#e9977a');
      addBox(parent, 1.25, 1.2, 0.1, 0.12, 0.12, 1.1, '#f0c36b');
      addPerson(parent, -0.9, 1.0, value);
      addDog(parent, 0.15, 1.0, value);
    } else {
      if (value % 3 === 1) {
        addBox(parent, 0.45, 0.18, 0.4, 1.45, 0.2, 1.1, '#e6d1ab');
        addRound(parent, 0.45, 0.38, 0.4, 0.42, 0.15, '#8ec1d0');
      } else {
        addBox(parent, 0.45, 0.15, 0.4, 1.3, 0.16, 0.55, '#e6d1ab');
        addBox(parent, 0.45, 0.42, 0.4, 1.0, 0.1, 0.22, '#ba8862');
      }
      addPerson(parent, -0.7, 0.7, value);
      if (value % 3 === 0) addDog(parent, 0.1, 0.9, value);
      if (value % 5 === 0) addRound(parent, -0.6, 0.32, -0.2, 0.28, 0.22, '#e8988f');
    }
  };
  let logoTexture: THREE.CanvasTexture | null = null;
  let logoSign: THREE.Mesh | null = null;
  const logoImage = new Image();
  logoImage.src = '/images/marketing/logo.png';
  logoImage.onload = () => {
    const surface = document.createElement('canvas');
    surface.width = 256;
    surface.height = 256;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.clip();
    // Crop the checkerboard baked into the source outside its circular logo.
    ctx.drawImage(logoImage, 50, 50, 924, 924, 0, 0, 256, 256);
    logoTexture = new THREE.CanvasTexture(surface);
    logoTexture.colorSpace = THREE.SRGBColorSpace;
    if (logoSign) {
      const signMaterial = logoSign.material as THREE.MeshBasicMaterial;
      signMaterial.map = logoTexture;
      signMaterial.needsUpdate = true;
      requestDraw();
    }
  };
  const tileSize = 6;
  let targetX = tileSize;
  let targetZ = tileSize;
  let currentCell = '';
  let frame = 0;
  let disposed = false;
  const worldTiles = new Map<string, THREE.Group>();
  const buildTile = (i: number, j: number) => {
    const group = new THREE.Group();
    group.position.set(i * tileSize, 0, j * tileSize);
    const value = seed(i, j);
    const road = mod(i, 4) === 0 || mod(j, 4) === 0;
    addBox(group, 0, -0.12, 0, tileSize, 0.18, tileSize, road ? '#838f91' : '#bedca8');
    if (road) {
      if (mod(i, 4) === 0 && mod(j, 4) !== 0)
        addBox(group, 0, -0.015, 0, 0.1, 0.025, 1.0, '#f7efdb');
      else if (mod(j, 4) === 0 && mod(i, 4) !== 0)
        addBox(group, 0, -0.015, 0, 1.0, 0.025, 0.1, '#f7efdb');
      if (mod(i, 4) === 0 && mod(j, 4) === 0)
        for (let k = -2; k <= 2; k++)
          addBox(group, k * 0.35, 0.0, 2.0, 0.19, 0.025, 0.75, '#f9f5e7');
      if (value % 9 === 1) {
        addBox(group, 2.2, 0.65, 2.2, 0.09, 1.3, 0.09, '#657a72');
        addRound(group, 2.2, 1.35, 2.2, 0.15, 0.15, '#fff1c9');
      }
      if (value % 11 === 0) {
        const paint = ['#db8876', '#e9bc7c', '#8cb8c2', '#f5e7ca'][value % 4];
        addBox(group, -0.5, 0.22, 0, 1.0, 0.38, 0.58, paint);
        addBox(group, -0.5, 0.46, 0, 0.48, 0.2, 0.5, '#c4dedd');
      }
    } else {
      addBox(group, 0, 0.0, 0, 5.6, 0.12, 5.6, '#e7dfca');
      const central = i === 1 && j === 1;
      const academy = i === 2 && j === -1;
      const boarding = i === -1 && j === 2;
      const training = i === 3 && j === 3;
      const play = i === 5 && j === 1;
      const garden = i === -1 && j === 3;
      const nearFlagship = Math.abs(i - 1) <= 1 && Math.abs(j - 1) <= 1;
      const park =
        training ||
        play ||
        garden ||
        (!central && !academy && !boarding && (nearFlagship || value % 7 < 3));
      if (park) addPark(group, garden ? value - (value % 3) + 1 : value, training, play);
      else {
        const kind = central
          ? 'store'
          : academy
            ? 'academy'
            : boarding
              ? 'boarding'
              : value % 13 === 0
                ? 'corner'
                : 'home';
        const dimensions = addBuilding(group, value, kind);
        if (central) {
          const sign = new THREE.Mesh(
            new THREE.CircleGeometry(0.9, 32),
            new THREE.MeshBasicMaterial({ color: '#fff9e9', map: logoTexture, transparent: true }),
          );
          sign.position.set(0, dimensions.h - 1.05, dimensions.d / 2 + 0.22);
          const rim = new THREE.Mesh(logoRimGeometry, material('#bd9a68'));
          rim.position.set(0, dimensions.h - 1.05, dimensions.d / 2 + 0.2);
          group.add(rim);
          group.add(sign);
          logoSign = sign;
        }
        if (!central && value % 3 === 0) addTree(group, -2.0, -1.9, value);
        if (value % 4 === 0) addPerson(group, 1.6, 2.25, value);
        if (value % 9 === 0 && !boarding) addDog(group, 0.8, 2.3, value);
      }
    }
    ground.add(group);
    return group;
  };
  const syncTiles = () => {
    const ci = Math.round(targetX / tileSize);
    const cj = Math.round(targetZ / tileSize);
    const radius = Math.min(
      8,
      Math.ceil(Math.max(canvas.clientWidth, canvas.clientHeight) / 129) + 2,
    );
    const key = `${ci},${cj},${radius}`;
    if (currentCell === key) return;
    currentCell = key;
    const needed = new Set<string>();
    for (let i = ci - radius; i <= ci + radius; i++)
      for (let j = cj - radius; j <= cj + radius; j++) {
        const id = `${i},${j}`;
        needed.add(id);
        if (!worldTiles.has(id)) worldTiles.set(id, buildTile(i, j));
      }
    for (const [id, group] of worldTiles)
      if (!needed.has(id)) {
        ground.remove(group);
        worldTiles.delete(id);
        if (logoSign && group.children.includes(logoSign)) {
          logoSign.geometry.dispose();
          (logoSign.material as THREE.Material).dispose();
          logoSign = null;
        }
      }
  };
  const draw = () => {
    frame = 0;
    if (disposed) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    // Fixed world-to-screen scale keeps buildings the same size on all viewports.
    camera.left = -width / 43;
    camera.right = width / 43;
    camera.top = height / 43;
    camera.bottom = -height / 43;
    camera.updateProjectionMatrix();
    camera.position.set(targetX + 30, 38, targetZ + 30);
    camera.lookAt(targetX, 0, targetZ);
    syncTiles();
    renderer.render(scene, camera);
  };
  function requestDraw() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  let lastX: number | null = null;
  let lastY = 0;
  const pointerDown = (event: PointerEvent) => {
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
  };
  const pointerMove = (event: PointerEvent) => {
    if (lastX === null) return;
    const dx = (event.clientX - lastX) * 0.065;
    const dy = (event.clientY - lastY) * 0.085;
    targetX += -dx - dy;
    targetZ += dx - dy;
    lastX = event.clientX;
    lastY = event.clientY;
    requestDraw();
  };
  const pointerUp = () => {
    lastX = null;
  };
  const keyDown = (event: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') {
      targetX -= 2.5;
      targetZ += 2.5;
    }
    if (event.key === 'ArrowRight') {
      targetX += 2.5;
      targetZ -= 2.5;
    }
    if (event.key === 'ArrowUp') {
      targetX -= 2.5;
      targetZ -= 2.5;
    }
    if (event.key === 'ArrowDown') {
      targetX += 2.5;
      targetZ += 2.5;
    }
    requestDraw();
  };
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  canvas.addEventListener('keydown', keyDown);
  const observer = new ResizeObserver(requestDraw);
  observer.observe(canvas);
  requestDraw();
  return {
    reset() {
      targetX = tileSize;
      targetZ = tileSize;
      requestDraw();
    },
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointermove', pointerMove);
      canvas.removeEventListener('pointerup', pointerUp);
      canvas.removeEventListener('pointercancel', pointerUp);
      canvas.removeEventListener('keydown', keyDown);
      logoImage.onload = null;
      if (logoSign) {
        logoSign.geometry.dispose();
        (logoSign.material as THREE.Material).dispose();
      }
      logoTexture?.dispose();
      boxGeometry.dispose();
      sphereGeometry.dispose();
      coneGeometry.dispose();
      hoopGeometry.dispose();
      logoRimGeometry.dispose();
      gableGeometry.dispose();
      for (const item of materials.values()) item.dispose();
      renderer.dispose();
    },
  };
}
