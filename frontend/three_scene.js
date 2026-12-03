import * as THREE from "three";

const host = document.getElementById("three-scene");
const fallback = host?.querySelector(".three-fallback");
if (!host) throw new Error("Three.js scene host was not found.");

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
} catch (error) {
  console.info("Three.js is unavailable; keeping the CSS artwork fallback.", error);
}

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const ambient = new THREE.AmbientLight(0xffffff, 2.2);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(0xb9d2ff, 35, 12);
  keyLight.position.set(-2.4, 1.8, 3.5);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x5bc0eb, 28, 12);
  fillLight.position.set(2.5, -1.6, 2.6);
  scene.add(fillLight);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.08, 2),
    new THREE.MeshPhysicalMaterial({
      color: 0xc5ddff, roughness: 0.25, metalness: 0.08,
      transparent: true, opacity: 0.5, transmission: 0.16, clearcoat: 0.8
    })
  );
  scene.add(core);

  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.14, 2),
    new THREE.MeshBasicMaterial({ color: 0x4f86d9, wireframe: true, transparent: true, opacity: 0.28 })
  );
  scene.add(shell);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x67c7f2, transparent: true, opacity: 0.72 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.009, 8, 150), ringMaterial);
  ringA.rotation.set(1.05, 0.25, -0.24);
  scene.add(ringA);
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.006, 8, 150),
    new THREE.MeshBasicMaterial({ color: 0x7ea7e8, transparent: true, opacity: 0.48 })
  );
  ringB.rotation.set(0.4, 1.18, 0.2);
  scene.add(ringB);

  const orbSpecs = [
    { color: 0x79b8ff, size: 0.115, position: [1.55, 0.35, 0.05] },
    { color: 0x67d1df, size: 0.085, position: [-1.45, -0.6, 0.4] },
    { color: 0xa9c8ff, size: 0.065, position: [0.05, 1.42, 0.25] }
  ];
  const orbs = orbSpecs.map(({ color, size, position }) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(size, 24, 18),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
    );
    orb.position.set(...position);
    scene.add(orb);
    return orb;
  });

  const particlePositions = new Float32Array(150 * 3);
  for (let i = 0; i < particlePositions.length; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 4.7;
    particlePositions[i + 1] = (Math.random() - 0.5) * 4.1;
    particlePositions[i + 2] = (Math.random() - 0.5) * 2.2;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ color: 0x9ebefa, size: 0.018, transparent: true, opacity: 0.62, sizeAttenuation: true })
  );
  scene.add(particles);

  const resize = () => {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  let time = 0;
  const render = () => {
    time += 0.004;
    core.rotation.y = time * 0.3;
    core.rotation.x = Math.sin(time * 0.45) * 0.11;
    shell.rotation.copy(core.rotation);
    ringA.rotation.z += motionPreference.matches ? 0 : 0.0008;
    ringB.rotation.y += motionPreference.matches ? 0 : 0.0006;
    particles.rotation.y = time * 0.05;
    orbs.forEach((orb, index) => {
      orb.position.y = orbSpecs[index].position[1] + Math.sin(time * 1.4 + index * 1.8) * 0.07;
    });
    renderer.render(scene, camera);
  };

  const setMotion = () => renderer.setAnimationLoop(motionPreference.matches ? null : render);
  motionPreference.addEventListener?.("change", setMotion);
  const setSceneTheme = (dark) => {
    shell.material.color.set(dark ? 0x8db7ff : 0x4f86d9);
    particles.material.color.set(dark ? 0xc6dcff : 0x9ebefa);
    keyLight.color.set(dark ? 0x7ea7ff : 0xb9d2ff);
    fillLight.color.set(dark ? 0x42b9e0 : 0x5bc0eb);
    renderer.render(scene, camera);
  };
  window.addEventListener("veritas-theme-change", (event) => setSceneTheme(event.detail?.theme === "dark"));

  resize();
  setSceneTheme(document.body.dataset.theme === "dark");
  setMotion();
  if (fallback) fallback.remove();
}
