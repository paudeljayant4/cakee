import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FontLoader } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "https://cdn.jsdelivr.net/npm/three@0.160/examples/jsm/geometries/TextGeometry.js";

const overlay = document.getElementById("overlay");
const startBtn = document.getElementById("startBtn");
const music = document.getElementById("bgMusic");

let cakeGroup, flame, flameLight;
let rotating = true;

/* Scene Setup */

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x120000, 10, 40);

const camera = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, 0.1, 100);
camera.position.set(0,10,25);

const renderer = new THREE.WebGLRenderer({ antialias:true });
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;
document.body.appendChild(renderer.domElement);

/* Bloom */

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight),
  1.6,
  0.4,
  0.85
));

/* Lights */

scene.add(new THREE.AmbientLight(0xffcccc, 0.4));
const spot = new THREE.SpotLight(0xff8888, 3);
spot.position.set(5,15,5);
spot.castShadow = true;
scene.add(spot);

/* Cake Group */

cakeGroup = new THREE.Group();
scene.add(cakeGroup);

const velvetMat = new THREE.MeshStandardMaterial({ color:0x5c0000, roughness:0.9 });
const creamMat = new THREE.MeshStandardMaterial({ color:0xfff0f5, roughness:0.3 });

function layer(r,h,y,mat){
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,64),mat);
  mesh.position.y = y;
  mesh.castShadow = true;
  cakeGroup.add(mesh);
}

layer(3,1.5,1,velvetMat);
layer(3.05,0.4,2,creamMat);
layer(2.8,1.2,3,velvetMat);
layer(2.9,0.5,3.9,creamMat);

/* Candle + Flame */

const candle = new THREE.Mesh(
  new THREE.CylinderGeometry(0.15,0.15,1.5,32),
  new THREE.MeshStandardMaterial({color:0xffffff})
);
candle.position.y = 5;
cakeGroup.add(candle);

flame = new THREE.Mesh(
  new THREE.SphereGeometry(0.25,32,32),
  new THREE.MeshBasicMaterial({color:0xffaa00})
);
flame.position.y = 6;
cakeGroup.add(flame);

flameLight = new THREE.PointLight(0xffaa33,3,6);
flameLight.position.y = 6;
cakeGroup.add(flameLight);

/* 3D Text */

new FontLoader().load(
"https://threejs.org/examples/fonts/helvetiker_regular.typeface.json",
font=>{
  const geo = new TextGeometry("Himani",{
    font:font,
    size:0.6,
    height:0.2,
    bevelEnabled:true,
    bevelThickness:0.05,
    bevelSize:0.03
  });
  geo.center();
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color:0xffffff,
      emissive:0xffe6f0,
      emissiveIntensity:0.4
    })
  );
  mesh.position.y = 4.3;
  cakeGroup.add(mesh);
});

/* Real Rose Petal Geometry */

function createPetal(){
  const shape = new THREE.Shape();
  shape.moveTo(0,0);
  shape.bezierCurveTo(0.5,1,1,1,1.2,0);
  shape.bezierCurveTo(1,-1,0.5,-1,0,0);

  const geo = new THREE.ExtrudeGeometry(shape,{
    depth:0.1,
    bevelEnabled:true,
    bevelThickness:0.05,
    bevelSize:0.05
  });

  const mat = new THREE.MeshStandardMaterial({
    color:0xff0033,
    roughness:0.6
  });

  return new THREE.Mesh(geo,mat);
}

const petals = [];
for(let i=0;i<30;i++){
  const p = createPetal();
  p.position.set((Math.random()-0.5)*10,Math.random()*10+5,(Math.random()-0.5)*10);
  p.rotation.x = Math.random()*Math.PI;
  petals.push(p);
  scene.add(p);
}

/* Fireflies */

const fireflies = [];
for(let i=0;i<20;i++){
  const fly = new THREE.Mesh(
    new THREE.SphereGeometry(0.05,8,8),
    new THREE.MeshBasicMaterial({color:0xffffaa})
  );
  fly.position.set((Math.random()-0.5)*10,Math.random()*6+2,(Math.random()-0.5)*10);
  fireflies.push(fly);
  scene.add(fly);
}

/* Cinematic Intro */

let introProgress = 0;

/* Animation */

function animate(){
  requestAnimationFrame(animate);

  if(introProgress < 1){
    introProgress += 0.01;
    camera.position.lerp(new THREE.Vector3(0,6,12), introProgress);
    camera.lookAt(0,3,0);
  }

  if(rotating) cakeGroup.rotation.y += 0.005;

  flame.scale.y = 1 + Math.sin(Date.now()*0.02)*0.3;
  flameLight.intensity = 3 + Math.sin(Date.now()*0.03)*0.5;

  petals.forEach(p=>{
    p.position.y -= 0.02;
    p.rotation.z += 0.01;
    if(p.position.y < 0) p.position.y = Math.random()*10+5;
  });

  fireflies.forEach(f=>{
    f.position.y += Math.sin(Date.now()*0.002)*0.005;
  });

  composer.render();
}

animate();

/* Blow Candle */

window.addEventListener("click",()=>{
  if(flame){
    cakeGroup.remove(flame);
    cakeGroup.remove(flameLight);
    rotating = false;
  }
});

/* Music Fade In */

startBtn.addEventListener("click",()=>{
  overlay.style.opacity = "0";
  setTimeout(()=>overlay.style.display="none",1500);
  music.volume = 0;
  music.play();
  let fade = setInterval(()=>{
    if(music.volume < 1){
      music.volume += 0.02;
    } else clearInterval(fade);
  },100);
});

/* Resize */

window.addEventListener("resize",()=>{
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  composer.setSize(innerWidth,innerHeight);
});
