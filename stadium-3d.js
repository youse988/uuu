import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

(function () {
  var container = document.getElementById('stadium-3d-container');
  var canvas = document.getElementById('stadium-3d-canvas');
  if (!container || !canvas) return;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe2e8ef);
  scene.fog = new THREE.Fog(0xe2e8ef, 15, 35);

  var camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 12, 18);
  camera.lookAt(0, 0, 0);

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 12;
  controls.maxDistance = 35;
  controls.maxPolarAngle = Math.PI * 0.48;

  var ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  var sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(10, 20, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  scene.add(sun);

  var pitchShape = new THREE.Shape();
  var pitchRx = 1.5, pitchRz = 0.9;
  for (var i = 0; i <= 64; i++) {
    var t = (i / 64) * Math.PI * 2;
    var x = Math.cos(t) * pitchRx;
    var z = Math.sin(t) * pitchRz;
    if (i === 0) pitchShape.moveTo(x, z);
    else pitchShape.lineTo(x, z);
  }
  pitchShape.closePath();
  var pitchGeom = new THREE.ShapeGeometry(pitchShape);
  var pitchMat = new THREE.MeshLambertMaterial({ color: 0x2d5a27 });
  var pitch = new THREE.Mesh(pitchGeom, pitchMat);
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  scene.add(pitch);

  var lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  var lineGeom = new THREE.PlaneGeometry(0.05, pitchRz * 2);
  var line = new THREE.Mesh(lineGeom, lineMat);
  line.rotation.x = -Math.PI / 2;
  pitch.add(line);
  var circleGeom = new THREE.RingGeometry(0.25, 0.28, 32);
  var circle = new THREE.Mesh(circleGeom, lineMat);
  circle.rotation.x = -Math.PI / 2;
  pitch.add(circle);

  var tribunaGeom = new THREE.RingGeometry(0.95, 1.02, 64);
  var tribunaMat = new THREE.MeshLambertMaterial({ color: 0xc9a227 });
  var tribuna = new THREE.Mesh(tribunaGeom, tribunaMat);
  tribuna.rotation.x = -Math.PI / 2;
  tribuna.position.y = 0.01;
  scene.add(tribuna);

  var bowlOuter = 2.2;
  var bowlInner = 1.1;
  var bowlHeight = 0.8;
  var bowlShape = new THREE.Shape();
  bowlShape.moveTo(bowlOuter, 0);
  for (var j = 0; j <= 64; j++) {
    var a = (j / 64) * Math.PI * 2;
    bowlShape.lineTo(Math.cos(a) * bowlOuter, Math.sin(a) * bowlOuter);
  }
  bowlShape.closePath();
  var hole = new THREE.Path();
  hole.moveTo(bowlInner, 0);
  for (var k = 64; k >= 0; k--) {
    var b = (k / 64) * Math.PI * 2;
    hole.lineTo(Math.cos(b) * bowlInner, Math.sin(b) * bowlInner);
  }
  bowlShape.holes.push(hole);
  var bowlGeom = new THREE.ExtrudeGeometry(bowlShape, { depth: bowlHeight, bevelEnabled: false });
  bowlGeom.rotateX(-Math.PI / 2);
  bowlGeom.translate(0, 0, -bowlHeight);
  var bowlMat = new THREE.MeshLambertMaterial({ color: 0x0d3b66 });
  var bowl = new THREE.Mesh(bowlGeom, bowlMat);
  bowl.position.y = -bowlHeight * 0.5;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  scene.add(bowl);
  bowl.scale.set(1.4, 1, 1.2);

  var groundGeom = new THREE.CircleGeometry(12, 32);
  var groundMat = new THREE.MeshLambertMaterial({ color: 0xc5d0d9 });
  var ground = new THREE.Mesh(groundGeom, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  scene.add(ground);

  function onResize() {
    if (!container || !container.parentElement) return;
    var width = container.clientWidth;
    var height = Math.min(420, Math.max(280, width * 0.65));
    canvas.width = width;
    canvas.height = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', onResize);
  onResize();
  animate();
})();
