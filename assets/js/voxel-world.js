import * as THREE from "three";

const canvas = document.querySelector("[data-world-canvas]");
const status = document.querySelector("[data-world-status]");
const locationLabel = document.querySelector("[data-location]");
const interactButton = document.querySelector("[data-interact]");
const interactionPrompt = document.querySelector("[data-interaction-prompt]");
const transitionScreen = document.querySelector("[data-transition]");
const entryScreen = document.querySelector("[data-entry-sequence]");
const inventoryDialog = document.querySelector("[data-inventory-dialog]");
const inventoryContent = document.querySelector("[data-inventory-content]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const chestDetails = {
  hobby: {
    number: "01",
    category: "HOBBY CHEST · SMALL JOYS",
    title: "Little things I love doing",
    description: "A quiet hour, a favorite sound, or something made by hand.",
    cards: [
      { title: "Reading in rainy weather", text: "A book, a rainy window, and a slower afternoon.", symbol: "⌁", color: "#739ca2", tag: "A SLOW MOMENT" },
      { title: "Listening to music", text: "Making room in the day for a favorite sound.", symbol: "♫", color: "#927aa2", tag: "GOOD SOUND" },
      { title: "Making decorative objects", text: "Enjoying the process of making something by hand.", symbol: "✿", color: "#b78369", tag: "MADE BY HAND" },
    ],
  },
  movies: {
    number: "02",
    category: "MOVIES CHEST · STORIES I LOVE",
    title: "For a good story night",
    description: "Watching movies and TV series is one of my favorite ways to unwind. These are a few stories I love.",
    cards: [
      { title: "Game of Thrones", text: "A series favorite.", symbol: "♜", color: "#536879", tag: "SERIES" },
      { title: "Breaking Bad", text: "A series favorite.", symbol: "◈", color: "#b27a3c", tag: "SERIES" },
      { title: "Stranger Things", text: "A series favorite.", symbol: "✦", color: "#824949", tag: "SERIES" },
      { title: "Avengers", text: "A film favorite.", symbol: "⎊", color: "#56778d", tag: "FILM" },
      { title: "Interstellar", text: "A film favorite.", symbol: "◉", color: "#536b83", tag: "FILM" },
      { title: "The Prestige", text: "A film favorite.", symbol: "◇", color: "#897a60", tag: "FILM" },
      { title: "Inception", text: "A film favorite.", symbol: "⌁", color: "#626684", tag: "FILM" },
    ],
  },
  mathematics: {
    number: "03",
    category: "MATHEMATICS CHEST · CURIOSITY",
    title: "A subject I keep coming back to",
    description: "Mathematics is my favorite subject. I'm a freshman studying for a B.S. in Mathematics at ADA University.",
    cards: [
      { title: "Patterns", text: "Looking for the structure beneath a problem.", symbol: "∑", color: "#597a68", tag: "MATHEMATICS" },
      { title: "Proofs", text: "Following an idea carefully, one step at a time.", symbol: "∴", color: "#7677a0", tag: "MATHEMATICS" },
      { title: "Curiosity", text: "A favorite subject and the degree I'm working toward.", symbol: "π", color: "#a57655", tag: "ADA UNIVERSITY" },
    ],
  },
  music: {
    number: "04",
    category: "MUSIC CHEST · A FAVORITE SOUND",
    title: "A little space for music",
    description: "Listening to music is one of the simple things I enjoy. I haven't listed specific artists or genres here.",
    cards: [
      { title: "Listening to music", text: "A personal interest, with no particular artist or genre attached.", symbol: "♫", color: "#876f9c", tag: "A PERSONAL INTEREST" },
      { title: "A quiet pause", text: "Sometimes the best part is simply pressing play.", symbol: "♪", color: "#638b82", tag: "A SMALL RESET" },
    ],
  },
  memories: {
    number: "05",
    category: "MEMORIES CHEST · CAMPUS & MAKING",
    title: "Little moments worth keeping",
    description: "A few snapshots from campus, shared learning, and hands-on projects.",
    cards: [
      { title: "Finding my people at the club fair", text: "Campus life", image: "./images/club-fair.jpg", alt: "Students visiting club booths at a campus fair." },
      { title: "A room full of questions", text: "Good conversations", image: "./images/seminar-speaker.jpg", alt: "A speaker sharing ideas during a campus seminar." },
      { title: "An evening with CineMates", text: "Club moments", image: "./images/cinemates-event.jpg", alt: "Students gathered for a campus cinema club event." },
      { title: "Celebrating 20 years of ADA", text: "A campus milestone", image: "./images/ada-anniversary.jpg", alt: "A campus display celebrating ADA University's twentieth anniversary." },
      { title: "Learning around the table", text: "Campus life", image: "./images/seminar-room.jpg", alt: "Students seated around a seminar room table." },
      { title: "Making logic visible", text: "Hands-on learning", image: "./images/logic-gates-breadboard.jpg", alt: "A breadboard circuit with jumper wires and a lit LED." },
      { title: "One more test on the breadboard", text: "Learning by doing", image: "./images/logic-gates-demo.jpg", alt: "A hand testing a button on a breadboard circuit." },
      { title: "A robot taking shape", text: "Robotics", image: "./images/Project3 photo.jpeg", alt: "A small programmable robotics vehicle on a work table beside a laptop." },
    ],
  },
  books: {
    number: "06",
    category: "BOOKS CHEST · RAINY-DAY READING",
    title: "A good book and a rainy day",
    description: "Reading a book when the weather turns rainy is one of my favorite ways to spend a quiet moment.",
    cards: [
      { title: "A slower afternoon", text: "A reading ritual I enjoy, especially when it rains.", symbol: "▤", color: "#72949b", tag: "READING TIME" },
      { title: "No list, just the feeling", text: "I haven't named specific favorite book titles; the rainy-day reading is the detail I want to keep.", symbol: "✧", color: "#a58367", tag: "A PERSONAL FAVORITE" },
    ],
  },
};
const chestLabels = {
  hobby: "Hobby chest",
  movies: "Movies chest",
  mathematics: "Mathematics chest",
  music: "Music chest",
  memories: "Memories chest",
  books: "Books chest",
};

const materialCache = new Map();
const staticBatches = new WeakMap();
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const worldStates = {
  meadow: { name: "THE MEADOW", scene: null, colliders: [], chests: [], doors: [] },
  house: { name: "THE LITTLE HOUSE", scene: null, colliders: [], chests: [], doors: [] },
};
const keys = new Set();
const heldDirections = new Set();
const clock = new THREE.Clock();

let renderer;
let camera;
let activeWorld = worldStates.meadow;
let player;
let playerBody;
let playerFacing = 0;
let cameraOrbit = 0;
let cameraPitch = 0.28;
let cameraFocus = new THREE.Vector3();
let cameraInitialized = false;
let velocityX = 0;
let velocityZ = 0;
let velocityY = 0;
let grounded = true;
let movementSpeed = 0;
let nearbyInteraction = null;
let lastInteraction = null;
let lastInteractionType = null;
let lastCanInteract = null;
let transitionBusy = false;
let selectedChest = null;
let previousFocus = null;
let dragPointer = null;
let previousPointer = null;
let worldAnimations = [];
let chestLids = [];
let entryTimer = 0;

function getMaterial(color, options = {}) {
  const key = `${color}:${options.roughness ?? 1}:${options.emissive ?? 0}:${options.emissiveIntensity ?? 0}`;
  if (!materialCache.has(key)) {
    materialCache.set(key, new THREE.MeshStandardMaterial({
      color,
      roughness: options.roughness ?? 1,
      metalness: options.metalness ?? 0,
      emissive: options.emissive ?? 0,
      emissiveIntensity: options.emissiveIntensity ?? 0,
    }));
  }
  return materialCache.get(key);
}

function addBox(scene, x, y, z, width, height, depth, color, options = {}) {
  const material = getMaterial(color, options.material);
  let mesh = null;
  if (scene.isScene && options.batch !== false) {
    let sceneBatches = staticBatches.get(scene);
    if (!sceneBatches) {
      sceneBatches = new Map();
      staticBatches.set(scene, sceneBatches);
    }
    const castShadow = options.castShadow === true;
    const receiveShadow = options.receiveShadow !== false;
    const key = `${material.id}:${castShadow}:${receiveShadow}`;
    let batch = sceneBatches.get(key);
    if (!batch) {
      batch = { material, castShadow, receiveShadow, matrices: [] };
      sceneBatches.set(key, batch);
    }
    const transform = new THREE.Object3D();
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    if (options.rotation) {
      transform.rotation.set(options.rotation.x ?? 0, options.rotation.y ?? 0, options.rotation.z ?? 0);
    }
    transform.updateMatrix();
    batch.matrices.push(transform.matrix.clone());
  } else {
    mesh = new THREE.Mesh(boxGeometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    mesh.castShadow = options.castShadow === true;
    mesh.receiveShadow = options.receiveShadow !== false;
    if (options.rotation) {
      mesh.rotation.set(options.rotation.x ?? 0, options.rotation.y ?? 0, options.rotation.z ?? 0);
    }
    scene.add(mesh);
  }
  if (options.solid) {
    const pad = options.padding ?? 0;
    options.colliders.push({
      minX: x - width / 2 - pad,
      maxX: x + width / 2 + pad,
      minZ: z - depth / 2 - pad,
      maxZ: z + depth / 2 + pad,
    });
  }
  return mesh;
}

function finalizeStaticBatches(scene) {
  const sceneBatches = staticBatches.get(scene);
  if (!sceneBatches) return;
  sceneBatches.forEach((batch) => {
    const instances = new THREE.InstancedMesh(boxGeometry, batch.material, batch.matrices.length);
    batch.matrices.forEach((matrix, index) => instances.setMatrixAt(index, matrix));
    instances.castShadow = batch.castShadow;
    instances.receiveShadow = batch.receiveShadow;
    instances.instanceMatrix.needsUpdate = true;
    scene.add(instances);
  });
  staticBatches.delete(scene);
}

function addFloor(scene, width, depth, color, x = 0, z = 0) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(x, 0, z);
  floor.receiveShadow = true;
  scene.add(floor);
  return floor;
}

function addVoxelGround(scene, size, seed = 0) {
  const geometry = new THREE.BoxGeometry(0.995, 0.06, 0.995);
  const colors = [0x6d9a62, 0x779f67, 0x719660, 0x82a66c, 0x668d5b];
  const count = size * size;
  const tiles = new THREE.InstancedMesh(geometry, getMaterial("#ffffff"), count);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  let index = 0;

  for (let z = -size / 2; z < size / 2; z += 1) {
    for (let x = -size / 2; x < size / 2; x += 1) {
      matrix.makeTranslation(x + 0.5, 0.03, z + 0.5);
      tiles.setMatrixAt(index, matrix);
      const tone = colors[(Math.abs(x * 13 + z * 7 + seed) % colors.length)];
      color.setHex(tone);
      tiles.setColorAt(index, color);
      index += 1;
    }
  }
  tiles.instanceMatrix.needsUpdate = true;
  tiles.receiveShadow = false;
  scene.add(tiles);
}

function addCollider(world, x, z, halfWidth, halfDepth = halfWidth) {
  world.colliders.push({
    minX: x - halfWidth,
    maxX: x + halfWidth,
    minZ: z - halfDepth,
    maxZ: z + halfDepth,
  });
}

function addTree(scene, world, x, z, scale = 1) {
  addBox(scene, x, 1.15 * scale, z, 0.68 * scale, 2.3 * scale, 0.7 * scale, "#765038", { solid: true, colliders: world.colliders, castShadow: true });
  addBox(scene, x, 2.55 * scale, z, 2.6 * scale, 1.5 * scale, 2.4 * scale, "#3d7048", { castShadow: true });
  addBox(scene, x - 0.72 * scale, 2.28 * scale, z + 0.22 * scale, 1.4 * scale, 1.25 * scale, 1.35 * scale, "#56824d", { castShadow: true });
  addBox(scene, x + 0.76 * scale, 2.34 * scale, z - 0.18 * scale, 1.35 * scale, 1.25 * scale, 1.5 * scale, "#4a7947", { castShadow: true });
  addBox(scene, x + 0.02 * scale, 3.43 * scale, z - 0.04 * scale, 1.7 * scale, 1.15 * scale, 1.8 * scale, "#618951", { castShadow: true });
  addCollider(world, x, z, 0.58 * scale);
}

function addFlower(scene, x, z, petalColor) {
  addBox(scene, x, 0.2, z, 0.08, 0.4, 0.08, "#608553", { castShadow: false });
  addBox(scene, x, 0.48, z, 0.24, 0.16, 0.24, petalColor, { castShadow: false });
  addBox(scene, x, 0.48, z, 0.09, 0.09, 0.09, "#edcf83", { castShadow: false });
}

function addTorch(scene, x, y, z) {
  addBox(scene, x, y - 0.24, z, 0.11, 0.55, 0.11, "#775035");
  const flame = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.18),
    new THREE.MeshStandardMaterial({ color: "#ffd27a", emissive: "#ef8f38", emissiveIntensity: 1.8 }),
  );
  flame.position.set(x, y + 0.12, z);
  scene.add(flame);
  const light = new THREE.PointLight("#ffc56b", 1.4, 7, 2);
  light.position.set(x, y + 0.18, z);
  scene.add(light);
  worldAnimations.push((time) => {
    if (reducedMotion) return;
    light.intensity = 1.2 + Math.sin(time * 5 + x * 3) * 0.12;
  });
}

function addChest(scene, world, id, x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);
  addBox(group, 0, 0.3, 0, 0.9, 0.6, 0.72, "#946236");
  addBox(group, 0, 0.3, 0.37, 0.72, 0.52, 0.035, "#b47b42");
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.59, -0.34);
  group.add(hinge);
  addBox(hinge, 0, 0.16, 0.34, 0.9, 0.32, 0.72, "#ac7741");
  addBox(hinge, 0, 0.16, 0.69, 0.72, 0.12, 0.04, "#c49350");
  addBox(group, 0, 0.34, 0.42, 0.14, 0.2, 0.06, "#e5bf69");
  const chest = { id, x, z, group, hinge, isOpen: false, angle: 0 };
  world.chests.push(chest);
  chestLids.push(chest);
  addCollider(world, x, z, 0.58, 0.5);
}

function addDoor(scene, world, x, z, rotation = 0) {
  const hinge = new THREE.Group();
  hinge.position.set(x - 0.55, 1, z);
  hinge.rotation.y = rotation;
  scene.add(hinge);
  addBox(hinge, 0.55, 0, 0, 1.1, 2, 0.16, "#895b37");
  addBox(hinge, 0.55, 0, 0.1, 0.08, 1.6, 0.035, "#bd8a52");
  addBox(hinge, 0.55, 0, -0.1, 0.08, 1.6, 0.035, "#bd8a52");
  return hinge;
}

function createCat(scene, world) {
  const cat = new THREE.Group();
  addBox(cat, 0, 0.31, 0, 0.58, 0.42, 0.8, "#dfcbb1");
  addBox(cat, 0, 0.68, -0.23, 0.52, 0.48, 0.48, "#efe1c9");
  addBox(cat, -0.16, 0.98, -0.4, 0.12, 0.3, 0.12, "#efe1c9");
  addBox(cat, 0.16, 0.98, -0.4, 0.12, 0.3, 0.12, "#efe1c9");
  addBox(cat, -0.12, 0.72, -0.48, 0.06, 0.06, 0.04, "#34413c", { castShadow: false });
  addBox(cat, 0.12, 0.72, -0.48, 0.06, 0.06, 0.04, "#34413c", { castShadow: false });
  const tail = addBox(cat, 0.34, 0.47, 0.34, 0.11, 0.6, 0.11, "#dfcbb1");
  tail.rotation.x = -0.7;
  cat.position.set(-5.4, 0, 8);
  scene.add(cat);
  worldAnimations.push((time) => {
    if (reducedMotion) return;
    cat.position.x = -5.4 + Math.sin(time * 0.34) * 3.4;
    cat.position.z = 8 + Math.cos(time * 0.28) * 2.1;
    cat.rotation.y = Math.sin(time * 0.34 + 1) > 0 ? Math.PI / 2 : -Math.PI / 2;
    cat.position.y = Math.abs(Math.sin(time * 2.1)) * 0.05;
  });
}

function createMeadow() {
  const world = worldStates.meadow;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#a8d1d1");
  scene.fog = new THREE.Fog("#b5d4c1", 34, 82);
  world.scene = scene;
  addFloor(scene, 90, 90, "#789c68");
  addVoxelGround(scene, 44, 5);

  scene.add(new THREE.HemisphereLight("#e3f4dc", "#637b55", 1.65));
  const sun = new THREE.DirectionalLight("#fff0cf", 2.7);
  sun.position.set(-13, 22, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  for (let z = -18; z <= 18; z += 1) {
    const x = Math.sin(z * 0.2) * 0.7;
    addBox(scene, x, 0.035, z, 1.5 + Math.sin(z) * 0.2, 0.08, 0.94, z % 2 ? "#b49365" : "#c0a475", { castShadow: false, receiveShadow: false });
  }

  [
    [-17, -15, 1.3], [-12, -18, 1], [-19, -5, 1.2], [-15, 10, 1.1],
    [16, -18, 1.25], [19, -12, 0.9], [17, 8, 1.1], [13, 17, 1.1],
    [-17, 19, 1.25], [-11, 17, 0.9], [20, 19, 1.2], [12, -1, 0.9],
  ].forEach(([x, z, scale]) => addTree(scene, world, x, z, scale));

  [
    [-8, 0, "#e9c47d"], [-8, 1, "#e8d9ef"], [-7, 6, "#e7a5a4"],
    [7, 7, "#e8d9ef"], [11, 1, "#e9c47d"], [12, -2, "#e7a5a4"],
    [-9, -5, "#e8d9ef"], [8, -15, "#e9c47d"], [5, 14, "#e7a5a4"],
    [-12, 11, "#e9c47d"], [11, 14, "#e8d9ef"], [3, 19, "#e7a5a4"],
  ].forEach(([x, z, color]) => addFlower(scene, x, z, color));

  const house = scene;
  addBox(house, 0, 0.5, -6.4, 10.4, 1, 9.2, "#8f603d");
  addBox(house, -4.9, 2.4, -6.4, 0.42, 3.8, 9.1, "#a06b41", { solid: true, colliders: world.colliders });
  addBox(house, 4.9, 2.4, -6.4, 0.42, 3.8, 9.1, "#a06b41", { solid: true, colliders: world.colliders });
  addBox(house, 0, 2.4, -10.8, 9.9, 3.8, 0.42, "#9d6841", { solid: true, colliders: world.colliders });
  addBox(house, -3.2, 2.4, -2, 3.8, 3.8, 0.42, "#9d6841", { solid: true, colliders: world.colliders });
  addBox(house, 3.2, 2.4, -2, 3.8, 3.8, 0.42, "#9d6841", { solid: true, colliders: world.colliders });
  addBox(house, -2.8, 5.4, -6.4, 5.9, 0.34, 10.1, "#634c3b", { rotation: { z: 0.48 } });
  addBox(house, 2.8, 5.4, -6.4, 5.9, 0.34, 10.1, "#634c3b", { rotation: { z: -0.48 } });
  addBox(house, 0, 6.72, -6.4, 0.42, 0.3, 10.2, "#684a36");
  addBox(house, -2.6, 2.4, -1.72, 0.14, 2.8, 0.18, "#553c2d");
  addBox(house, 2.6, 2.4, -1.72, 0.14, 2.8, 0.18, "#553c2d");
  const exteriorDoor = addDoor(scene, world, -0.55, -1.76);
  addBox(scene, -2.8, 2.3, -1.73, 1.7, 1.25, 0.12, "#6aadc0");
  addBox(scene, 2.8, 2.3, -1.73, 1.7, 1.25, 0.12, "#6aadc0");
  addBox(scene, -2.8, 2.3, -1.65, 1.85, 0.12, 0.2, "#6c4933");
  addBox(scene, 2.8, 2.3, -1.65, 1.85, 0.12, 0.2, "#6c4933");
  addBox(scene, -5.25, 0.48, -1.2, 1.1, 0.25, 2.5, "#987249");
  addBox(scene, 5.25, 0.48, -1.2, 1.1, 0.25, 2.5, "#987249");
  world.doors.push({ x: 0, z: -0.95, label: "Enter the house", hinge: exteriorDoor, destination: "house" });

  [
    [-8.5, 3.5, "hobby"], [10.5, 5, "movies"], [9.5, -14, "mathematics"],
  ].forEach(([x, z, id]) => addChest(scene, world, id, x, z));
  createCat(scene, world);

  const cloudMaterial = new THREE.MeshStandardMaterial({ color: "#fffbed", roughness: 1, transparent: true, opacity: 0.94 });
  [
    [-17, 5.6, -8], [-9, 5.9, -18], [9, 5.8, -17], [18, 5.4, -3], [15, 5.1, 7], [-16, 5.6, 10],
  ].forEach(([x, y, z], cloudIndex) => {
    const cloud = new THREE.Group();
    [
      [0, 0, 0, 4.5, 1.4, 1.8], [1.6, 0.35, 0, 2.8, 1.5, 1.7],
    ].forEach(([dx, dy, dz, w, h, d]) => {
      const puff = new THREE.Mesh(boxGeometry, cloudMaterial);
      puff.position.set(dx, dy, dz);
      puff.scale.set(w, h, d);
      cloud.add(puff);
    });
    cloud.position.set(x, y, z);
    scene.add(cloud);
    worldAnimations.push((time) => {
      if (reducedMotion) return;
      cloud.position.x = x + Math.sin(time * 0.06 + cloudIndex) * 1.2;
      cloud.position.y = y + Math.sin(time * 0.13 + cloudIndex) * 0.16;
    });
  });
  return world;
}

function createWindowView() {
  const surface = document.createElement("canvas");
  surface.width = 480;
  surface.height = 240;
  const context = surface.getContext("2d");
  const sky = context.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, "#97c9d2");
  sky.addColorStop(0.62, "#dae0b7");
  sky.addColorStop(0.63, "#83a96e");
  sky.addColorStop(1, "#5e8757");
  context.fillStyle = sky;
  context.fillRect(0, 0, 480, 240);
  context.fillStyle = "rgba(255, 239, 190, 0.8)";
  context.beginPath();
  context.arc(370, 48, 24, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#61875c";
  context.beginPath();
  context.moveTo(0, 180);
  context.quadraticCurveTo(100, 105, 235, 180);
  context.quadraticCurveTo(360, 116, 480, 171);
  context.lineTo(480, 240);
  context.lineTo(0, 240);
  context.fill();
  context.fillStyle = "#466e4e";
  for (let i = 0; i < 7; i += 1) {
    const x = 30 + i * 72;
    context.fillRect(x - 5, 129 + (i % 3) * 13, 10, 55);
    context.fillRect(x - 21, 111 + (i % 3) * 13, 42, 28);
  }
  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createInterior() {
  const world = worldStates.house;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#322b26");
  scene.fog = new THREE.Fog("#322b26", 34, 75);
  world.scene = scene;
  addFloor(scene, 15, 20, "#886345", 0, 0);
  addBox(scene, 0, -0.12, 0, 13, 0.22, 19, "#785a40", { receiveShadow: true });

  scene.add(new THREE.HemisphereLight("#f4dcb3", "#45362b", 2.1));
  const warmLight = new THREE.PointLight("#ffc274", 4, 34, 1.7);
  warmLight.position.set(0, 3.1, 1.8);
  scene.add(warmLight);
  worldAnimations.push((time) => {
    if (reducedMotion) return;
    warmLight.intensity = 3.8 + Math.sin(time * 2.5) * 0.18;
  });

  const wallColor = "#9c704b";
  const wallTrim = "#674c39";
  addBox(scene, -6.5, 2, 0, 0.4, 4, 17, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 6.5, 2, 0, 0.4, 4, 17, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 0, 2, -8.5, 3.8, 4, 0.4, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, -5.4, 2, -8.5, 2.2, 4, 0.4, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 5.4, 2, -8.5, 2.2, 4, 0.4, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, -3.9, 1.1, 8.5, 5.2, 2.2, 0.4, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 3.9, 1.1, 8.5, 5.2, 2.2, 0.4, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, -3.2, 3.8, 0, 6.6, 0.25, 17, wallTrim);
  addBox(scene, 3.2, 3.8, 0, 6.6, 0.25, 17, wallTrim);

  addBox(scene, -4.45, 1.9, -2.2, 4.1, 3.8, 0.28, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 4.45, 1.9, -2.2, 4.1, 3.8, 0.28, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, -2.3, 1.9, -2.2, 1.4, 3.8, 0.28, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 2.3, 1.9, -2.2, 1.4, 3.8, 0.28, wallColor, { solid: true, colliders: world.colliders });
  addBox(scene, 0, 3.6, -2.2, 3.2, 0.4, 0.3, wallColor);

  const windowTexture = createWindowView();
  [-3.1, 3.1].forEach((x) => {
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.35),
      new THREE.MeshBasicMaterial({ map: windowTexture }),
    );
    pane.position.set(x, 2.45, -8.27);
    scene.add(pane);
    addBox(scene, x, 3.17, -8.25, 2.65, 0.12, 0.22, wallTrim);
    addBox(scene, x, 1.73, -8.25, 2.65, 0.12, 0.22, wallTrim);
    addBox(scene, x - 1.27, 2.45, -8.25, 0.12, 1.55, 0.22, wallTrim);
    addBox(scene, x + 1.27, 2.45, -8.25, 0.12, 1.55, 0.22, wallTrim);
    addBox(scene, x, 2.45, -8.2, 0.08, 1.35, 0.16, "#74533c");
    addBox(scene, x, 2.45, -8.2, 2.4, 0.08, 0.16, "#74533c");
  });

  const interiorDoor = addDoor(scene, world, -0.55, 8.22);
  world.doors.push({ x: 0, z: 7.05, label: "Leave the house", hinge: interiorDoor, destination: "meadow" });

  addBox(scene, -4.5, 0.58, 2.5, 1.25, 1.1, 1.1, "#5b5148", { solid: true, colliders: world.colliders });
  addBox(scene, -4.5, 1.2, 2.5, 1.05, 0.22, 0.95, "#413c36");
  addBox(scene, -4.5, 0.78, 3.08, 0.4, 0.38, 0.06, "#e7783f", { material: { emissive: "#c45722", emissiveIntensity: 1.15 } });
  addTorch(scene, -5.6, 2.1, 2.6);
  addBox(scene, 3.9, 0.56, 2.6, 1.35, 1.05, 1.2, "#9b6437", { solid: true, colliders: world.colliders });
  addBox(scene, 3.9, 1.1, 2.6, 1.25, 0.08, 1.1, "#bc864d");
  addBox(scene, 3.9, 0.82, 3.23, 0.18, 0.42, 0.08, "#e2bd67");

  addBox(scene, 3.85, 0.35, -5.6, 2.4, 0.62, 3, "#7b5940", { solid: true, colliders: world.colliders });
  addBox(scene, 3.85, 0.76, -5.6, 2.45, 0.18, 3.05, "#d5b88a");
  addBox(scene, 3.85, 1.22, -6.45, 1.15, 0.48, 0.65, "#e2cfad");
  addBox(scene, 3.85, 0.86, -5.6, 0.12, 0.3, 2.9, "#ad8059");

  [-5.45, -4.55].forEach((x) => {
    addBox(scene, x, 1.25, -5.5, 0.65, 2.5, 0.5, "#67472f", { solid: true, colliders: world.colliders });
    [-0.5, 0.25, 1].forEach((y) => addBox(scene, x, 1.25 + y, -5.18, 0.62, 0.08, 0.55, "#be9468"));
  });
  addBox(scene, -4.55, 0.92, -3.65, 2, 0.18, 1, "#8f6948", { solid: true, colliders: world.colliders });
  addBox(scene, -4.55, 0.48, -3.65, 0.12, 0.85, 0.12, "#67472f");
  addBox(scene, -3.85, 0.48, -3.65, 0.12, 0.85, 0.12, "#67472f");
  addBox(scene, -4.55, 1.55, -3.65, 0.38, 1.2, 0.38, "#c2a277");

  addTorch(scene, -5.95, 2.55, 1);
  addTorch(scene, 5.95, 2.55, 1);

  [
    [-4.7, 5.2, "music"], [4.5, 5.2, "memories"], [0, -6.1, "books"],
  ].forEach(([x, z, id]) => addChest(scene, world, id, x, z));
  return world;
}

function createPlayer(scene) {
  player = new THREE.Group();
  playerBody = new THREE.Group();
  player.add(playerBody);
  addBox(playerBody, 0, 0.53, 0, 0.68, 0.62, 0.4, "#536f9c");
  addBox(playerBody, 0, 1.12, 0, 0.52, 0.5, 0.48, "#d8b393");
  addBox(playerBody, 0, 1.43, -0.02, 0.56, 0.18, 0.5, "#443a35");
  addBox(playerBody, -0.12, 1.16, -0.25, 0.055, 0.06, 0.035, "#34413c", { castShadow: false });
  addBox(playerBody, 0.12, 1.16, -0.25, 0.055, 0.06, 0.035, "#34413c", { castShadow: false });
  const legs = [];
  [-0.18, 0.18].forEach((x) => {
    const leg = addBox(playerBody, x, 0.15, 0, 0.24, 0.4, 0.28, "#594b42");
    legs.push(leg);
  });
  worldAnimations.push((time, delta) => {
    const gait = reducedMotion ? 0 : Math.min(movementSpeed / 5.1, 1) * (grounded ? 0.36 : 0.12);
    const stride = Math.sin(time * 10) * gait;
    legs[0].rotation.x = THREE.MathUtils.damp(legs[0].rotation.x, grounded ? stride : 0.12, 12, delta);
    legs[1].rotation.x = THREE.MathUtils.damp(legs[1].rotation.x, grounded ? -stride : -0.12, 12, delta);
    const bob = grounded && movementSpeed > 0.15 && !reducedMotion ? Math.abs(Math.sin(time * 10)) * 0.035 : 0;
    playerBody.position.y = THREE.MathUtils.damp(playerBody.position.y, bob, 14, delta);
  });
  player.traverse((object) => {
    if (object.isMesh) object.castShadow = true;
  });
  scene.add(player);
}

function makeRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 120);
}

function isBlocked(x, z, colliders, radius = 0.34) {
  return colliders.some((box) =>
    x + radius > box.minX
    && x - radius < box.maxX
    && z + radius > box.minZ
    && z - radius < box.maxZ);
}

function setPlayerPosition(x, z, yaw = 0) {
  player.position.set(x, 0, z);
  player.rotation.y = yaw;
  playerFacing = yaw;
  velocityX = 0;
  velocityZ = 0;
  velocityY = 0;
  grounded = true;
  movementSpeed = 0;
}

function updateMovement(delta) {
  let forward = 0;
  let side = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp") || heldDirections.has("forward")) forward += 1;
  if (keys.has("KeyS") || keys.has("ArrowDown") || heldDirections.has("back")) forward -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight") || heldDirections.has("right")) side += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft") || heldDirections.has("left")) side -= 1;
  const inputLength = Math.hypot(forward, side);
  if (inputLength > 0) {
    forward /= inputLength;
    side /= inputLength;
  }
  const viewYaw = cameraOrbit;
  const desiredSpeed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8.2 : 5.1;
  const targetVelocityX = (side * Math.cos(viewYaw) - forward * Math.sin(viewYaw)) * desiredSpeed;
  const targetVelocityZ = (-side * Math.sin(viewYaw) - forward * Math.cos(viewYaw)) * desiredSpeed;
  const acceleration = inputLength > 0 ? 18 : 24;
  velocityX = THREE.MathUtils.damp(velocityX, targetVelocityX, acceleration, delta);
  velocityZ = THREE.MathUtils.damp(velocityZ, targetVelocityZ, acceleration, delta);
  movementSpeed = Math.hypot(velocityX, velocityZ);

  const nextX = player.position.x + velocityX * delta;
  const limits = activeWorld === worldStates.meadow ? 22 : 5.7;
  if (Math.abs(nextX) < limits && !isBlocked(nextX, player.position.z, activeWorld.colliders)) {
    player.position.x = nextX;
  } else {
    velocityX = 0;
  }
  const nextZ = player.position.z + velocityZ * delta;
  if (Math.abs(nextZ) < (activeWorld === worldStates.meadow ? 22 : 7.6) && !isBlocked(player.position.x, nextZ, activeWorld.colliders)) {
    player.position.z = nextZ;
  } else {
    velocityZ = 0;
  }

  if (movementSpeed > 0.08) {
    const targetFacing = Math.atan2(-velocityX, -velocityZ);
    const angleDelta = THREE.MathUtils.euclideanModulo(targetFacing - playerFacing + Math.PI, Math.PI * 2) - Math.PI;
    playerFacing += angleDelta * (1 - Math.exp(-12 * delta));
    player.rotation.y = playerFacing;
  }
  velocityY -= 18 * delta;
  player.position.y = Math.max(0, player.position.y + velocityY * delta);
  grounded = player.position.y === 0;
  if (grounded && velocityY < 0) velocityY = 0;
}

function getInteraction() {
  let best = null;
  let bestDistance = Infinity;
  activeWorld.doors.forEach((door) => {
    const distance = Math.hypot(player.position.x - door.x, player.position.z - door.z);
    if (distance < 2.35 && distance < bestDistance) {
      best = { type: "door", data: door };
      bestDistance = distance;
    }
  });
  activeWorld.chests.forEach((chest) => {
    const distance = Math.hypot(player.position.x - chest.x, player.position.z - chest.z);
    if (distance < 1.75 && distance < bestDistance) {
      best = { type: "chest", data: chest };
      bestDistance = distance;
    }
  });
  return best;
}

function setStatus(message) {
  status.textContent = message;
}

function createInventoryCard(item) {
  const card = document.createElement("article");
  card.className = "inventory-card";

  if (item.image) {
    const image = document.createElement("img");
    image.className = "memory-card-image";
    image.src = item.image;
    image.alt = item.alt;
    image.loading = "lazy";
    image.addEventListener("error", () => {
      const fallback = document.createElement("div");
      fallback.className = "memory-image-fallback";
      fallback.textContent = "Campus memory";
      image.replaceWith(fallback);
    }, { once: true });
    card.append(image);
  } else {
    const visual = document.createElement("div");
    visual.className = "visual-tile";
    visual.style.setProperty("--tile-color", item.color);
    const stack = document.createElement("div");
    stack.className = "visual-tile-stack";
    const symbol = document.createElement("span");
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = item.symbol;
    const tag = document.createElement("small");
    tag.textContent = item.tag;
    stack.append(symbol, tag);
    visual.append(stack);
    card.append(visual);
  }

  const body = document.createElement("div");
  body.className = "inventory-card-body";
  const title = document.createElement("h3");
  title.textContent = item.title;
  body.append(title);
  if (item.text) {
    const text = document.createElement("p");
    text.textContent = item.text;
    body.append(text);
  }
  card.append(body);
  return card;
}

function openChest(chest) {
  const details = chestDetails[chest.id];
  if (!details || inventoryDialog.open) return;
  selectedChest = chest;
  previousFocus = document.activeElement;
  chest.isOpen = true;

  document.querySelector("[data-inventory-eyebrow]").textContent = `CHEST ${details.number} · ${details.category.split("·")[1].trim()}`;
  document.querySelector("[data-inventory-title]").textContent = details.title;
  document.querySelector("[data-inventory-description]").textContent = details.description;
  inventoryContent.replaceChildren(...details.cards.map(createInventoryCard));
  inventoryDialog.showModal();
  document.querySelector("[data-inventory-close]").focus();
  setStatus(`${details.title} opened. Close the chest panel to keep exploring.`);
}

function closeChest() {
  if (!inventoryDialog.open) return;
  inventoryDialog.close();
}

function transitionTo(destination, door) {
  if (transitionBusy) return;
  transitionBusy = true;
  door.hinge.rotation.y = -1.12;
  transitionScreen.classList.add("is-active");
  setStatus(destination === "house" ? "Stepping through the doorway…" : "Heading back outside…");

  window.setTimeout(() => {
    activeWorld.scene.remove(player);
    activeWorld = destination === "house" ? worldStates.house : worldStates.meadow;
    activeWorld.scene.add(player);
    locationLabel.textContent = activeWorld.name;
    worldAnimations = destination === "house" ? interiorAnimations : meadowAnimations;
    cameraOrbit = destination === "house" ? Math.PI : 0;
    cameraInitialized = false;
    setPlayerPosition(0, destination === "house" ? 4.35 : 1.7, destination === "house" ? Math.PI : 0);
    keys.clear();
    heldDirections.clear();
    transitionScreen.classList.remove("is-active");
    transitionBusy = false;
    setStatus(destination === "house"
      ? "Inside the little house: look around the living room, bedroom, and reading corner."
      : "Back in the meadow. The cat is somewhere nearby.");
  }, reducedMotion ? 0 : 320);
}

function interact() {
  if (!nearbyInteraction || transitionBusy || inventoryDialog.open) return;
  if (nearbyInteraction.type === "door") {
    transitionTo(nearbyInteraction.data.destination, nearbyInteraction.data);
  } else {
    openChest(nearbyInteraction.data);
  }
}

function updateInteraction() {
  nearbyInteraction = getInteraction();
  const canInteract = Boolean(nearbyInteraction) && !transitionBusy && !inventoryDialog.open;
  const type = nearbyInteraction?.type ?? null;
  const data = nearbyInteraction?.data ?? null;
  const changed = type !== lastInteractionType || data !== lastInteraction || canInteract !== lastCanInteract;
  if (!changed) return;

  interactButton.disabled = !canInteract;
  if (type === "door") {
    interactButton.textContent = data.label;
    interactionPrompt.innerHTML = `${data.label} <kbd>E</kbd>`;
  } else if (type === "chest") {
    const label = chestLabels[data.id];
    interactButton.textContent = `Open ${label}`;
    interactionPrompt.innerHTML = `Open ${label} <kbd>E</kbd>`;
  } else {
    interactButton.textContent = "Explore nearby";
    interactionPrompt.textContent = "";
  }

  interactionPrompt.classList.toggle("is-visible", canInteract);
  interactionPrompt.setAttribute("aria-hidden", String(!canInteract));
  if (canInteract && (data !== lastInteraction || type !== lastInteractionType)) {
    const label = nearbyInteraction.type === "door"
      ? nearbyInteraction.data.label
      : `Open the ${chestLabels[nearbyInteraction.data.id].toLowerCase()}`;
    setStatus(`${label}. Press E or use the on-screen button.`);
  }
  lastInteraction = data;
  lastInteractionType = type;
  lastCanInteract = canInteract;
}

function updateCamera(delta) {
  const orbit = cameraOrbit;
  const distance = 7.5;
  const horizontal = Math.cos(cameraPitch) * distance;
  const target = new THREE.Vector3(player.position.x, player.position.y + 1.12, player.position.z);
  const desired = new THREE.Vector3(
    player.position.x + Math.sin(orbit) * horizontal,
    player.position.y + 1.12 + Math.sin(cameraPitch) * distance,
    player.position.z + Math.cos(orbit) * horizontal,
  );
  if (!cameraInitialized) {
    camera.position.copy(desired);
    cameraFocus.copy(target);
    cameraInitialized = true;
  }
  camera.position.lerp(desired, reducedMotion ? 1 : 1 - Math.exp(-5.5 * delta));
  cameraFocus.lerp(target, reducedMotion ? 1 : 1 - Math.exp(-8 * delta));
  camera.lookAt(cameraFocus);
}

function animate() {
  window.requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.06);
  const time = clock.elapsedTime;
  if (!inventoryDialog.open && !transitionBusy) updateMovement(delta);
  updateInteraction();
  updateCamera(delta);
  worldAnimations.forEach((animateWorldObject) => animateWorldObject(time, delta));
  chestLids.forEach((chest) => {
    const targetAngle = chest.isOpen ? -1.08 : 0;
    chest.angle = reducedMotion ? targetAngle : THREE.MathUtils.damp(chest.angle, targetAngle, 8, delta);
    chest.hinge.rotation.x = chest.angle;
  });
  renderer.render(activeWorld.scene, camera);
}

function dismissEntry() {
  window.clearTimeout(entryTimer);
  entryScreen.classList.add("is-dismissed");
  canvas.focus({ preventScroll: true });
  setStatus("The meadow is yours to explore. Find a chest or head to the front door.");
}

function jump() {
  if (grounded && !inventoryDialog.open) {
    grounded = false;
    velocityY = 7.2;
  }
}

function onKeyDown(event) {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
  if (event.code === "KeyE" && !event.repeat) interact();
  if (event.code === "Space" && !event.repeat) jump();
  if (event.code === "Escape" && inventoryDialog.open) closeChest();
  if (event.code === "Enter" && entryScreen && !entryScreen.classList.contains("is-dismissed")) dismissEntry();
  keys.add(event.code);
}

function onKeyUp(event) {
  keys.delete(event.code);
}

function bindControls() {
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => {
    keys.clear();
    heldDirections.clear();
  });

  document.querySelectorAll("[data-move]").forEach((button) => {
    const direction = button.dataset.move;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      heldDirections.add(direction);
      button.classList.add("is-pressed");
    });
    const release = () => {
      heldDirections.delete(direction);
      button.classList.remove("is-pressed");
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  interactButton.addEventListener("click", interact);
  document.querySelector("[data-jump]").addEventListener("click", jump);
  document.querySelector("[data-skip-entry]").addEventListener("click", dismissEntry);
  document.querySelector("[data-inventory-close]").addEventListener("click", closeChest);
  inventoryDialog.addEventListener("click", (event) => {
    if (event.target === inventoryDialog) closeChest();
  });
  inventoryDialog.addEventListener("close", () => {
    if (selectedChest) {
      selectedChest.isOpen = false;
    }
    selectedChest = null;
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    dragPointer = event.pointerId;
    previousPointer = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== dragPointer || !previousPointer) return;
    const deltaX = event.clientX - previousPointer.x;
    const deltaY = event.clientY - previousPointer.y;
    previousPointer = { x: event.clientX, y: event.clientY };
    cameraOrbit -= deltaX * 0.004;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + deltaY * 0.003, -0.05, 0.72);
  });
  const endDrag = () => {
    dragPointer = null;
    previousPointer = null;
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
}

let meadowAnimations = [];
let interiorAnimations = [];

function initialize() {
  if (!canvas || !status || !interactButton) throw new Error("The game interface is missing required controls.");
  makeRenderer();
  const meadow = createMeadow();
  const meadowObjects = worldAnimations.slice();
  worldAnimations = [];
  const interior = createInterior();
  const interiorObjects = worldAnimations.slice();
  finalizeStaticBatches(meadow.scene);
  finalizeStaticBatches(interior.scene);
  worldAnimations = meadowObjects;
  meadowAnimations = meadowObjects;
  interiorAnimations = interiorObjects;
  createPlayer(meadow.scene);
  interiorAnimations.push(worldAnimations[worldAnimations.length - 1]);
  setPlayerPosition(0, 15, 0);
  bindControls();
  locationLabel.textContent = activeWorld.name;
  setStatus("The meadow is ready. Walk to the house or visit one of the six chests.");
  animate();

  if (reducedMotion) {
    dismissEntry();
  } else {
    entryTimer = window.setTimeout(dismissEntry, 1600);
  }
}

try {
  initialize();
} catch (error) {
  console.error("The 3D world could not be initialized.", error);
  if (status) status.textContent = "The 3D world could not start in this browser. You can still use the site navigation above.";
}
