let spinX = 0.002,
  spinY = 0,
  downX,
  downY,
  goTo;
function turnGlobe(lat, lon) {
  const x = (lat * Math.PI) / 180;
  const y = (-(lon + 90) * Math.PI) / 180;
  goTo = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0));
  spinX = spinY = 0;
}
function makeGlobe() {
  const canvas = document.querySelector("#globe");
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  const start = window.innerWidth < 600 ? 2 : 1.4;
  camera.position.z = start;
  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  resize();
  window.addEventListener("resize", resize);
  const pics = new THREE.TextureLoader();
  function ball(size, options) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 32), new THREE.MeshPhongMaterial(options));
    scene.add(mesh);
    return mesh;
  }
  const earth = ball(0.5, { map: pics.load("earthmap.jpeg"), bumpMap: pics.load("earthbump.jpeg"), bumpScale: 0.01 });
  const cloud = pics.load("earthCloud.png");
  const clouds = ball(0.52, { map: cloud, alphaMap: cloud, transparent: true });
  const light = new THREE.PointLight(0xffffff, 0.9);
  light.position.set(5, 3, 5);
  scene.add(light, new THREE.AmbientLight(0xffffff, 0.2));
  function animate() {
    requestAnimationFrame(animate);
    if (room.classList.contains("show")) return;
    [earth, clouds].forEach(function (mesh) {
      mesh.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), spinX);
      mesh.rotateOnWorldAxis(new THREE.Vector3(1, 0, 0), spinY);
      if (goTo) mesh.quaternion.slerp(goTo, 0.03);
    });
    spinX *= 0.98;
    spinY *= 0.98;
    renderer.render(scene, camera);
  }
  animate();
  let dragging = false;
  canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    dragging = true;
    goTo = null;
    downX = event.clientX;
    downY = event.clientY;
  });
  window.addEventListener("pointerup", function () {
    dragging = false;
  });
  canvas.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    spinX = (event.clientX - downX) * 0.0002;
    spinY = (event.clientY - downY) * 0.0002;
  });
}
makeGlobe();