import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91a99b);scene.fog=new THREE.FogExp2(0x91a99b,.0028);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,1100);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9edff,0x50523b,2.05));
const sun=new THREE.DirectionalLight(0xffe7bd,3.15);sun.position.set(-90,145,65);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-230;sun.shadow.camera.right=230;sun.shadow.camera.top=230;sun.shadow.camera.bottom=-230;sun.shadow.bias=-.00018;scene.add(sun);
const fill=new THREE.DirectionalLight(0xc3e2ff,.8);fill.position.set(90,55,-100);scene.add(fill);
const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x738767),dirtMat=mat(0x97633d),darkDirt=mat(0x765037),edgeMat=mat(0xd9c39a),whiteMat=mat(0xf0ead5),pineMat=mat(0x28493c),pineLight=mat(0x3b624a),trunkMat=mat(0x604831),blackMat=mat(0x171a18,.6),rubberMat=mat(0x171918,.75),metalMat=mat(0xbfc5b9,.32,.72),redMat=mat(0xe54729,.43),limeMat=mat(0xd5ff45,.38),blueMat=mat(0x277bb5,.4),yellowMat=mat(0xffb82e,.4),helmetMat=mat(0xf4f0d6,.32);
const groundHeight=(x,z)=>.65+Math.sin(x*.019)*1.7+Math.cos(z*.016)*1.8+Math.sin((x+z)*.012)*1.5+Math.cos((x-z)*.009)*1.1;
// A broad, rolling backcountry valley.
{
 const n=110,size=760,geo=new THREE.PlaneGeometry(size,size,n,n);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=groundHeight(x,z);p.setY(i,h);const v=.91+Math.sin(x*.07+z*.03)*.04;col.push(.36*v,.46*v,.29*v)}geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});const floor=new THREE.Mesh(geo,m);floor.receiveShadow=true;scene.add(floor);
}
// Closed, smooth mountain circuit and an arc-length lookup for stable bike handling.
const coursePoints=[];const count=22;
for(let i=0;i<count;i++){const a=i/count*Math.PI*2;const x=Math.cos(a)*115+Math.sin(a*2)*9;const z=Math.sin(a)*154+Math.sin(a*3)*5;coursePoints.push(new THREE.Vector3(x,groundHeight(x,z)+1.25,z));}
const course=new THREE.CatmullRomCurve3(coursePoints,true,'catmullrom',.36);const total=course.getLength();
function route(s){return course.getPointAt(((s%total)+total)%total/total)}
function tangent(s){const t=course.getTangentAt(((s%total)+total)%total/total);t.y=0;return t.normalize()}
function sideAt(s){const t=tangent(s);return new THREE.Vector3(t.z,0,-t.x)}
function basisPos(s,lateral=0){const p=route(s),side=sideAt(s);p.addScaledVector(side,lateral);return p}
// Dirt surface with shoulder bands, slight camber and softly varying earth tones.
{
 const steps=680,cols=10,width=16,verts=[],colors=[],uv=[],indices=[];
 for(let i=0;i<=steps;i++){const s=total*i/steps,p=route(s),side=sideAt(s),curveT=tangent(s);for(let j=0;j<=cols;j++){const q=j/cols*2-1;const camber=(1-q*q)*.12;verts.push(p.x+side.x*q*width*.5,p.y+camber,p.z+side.z*q*width*.5);uv.push(q*.5+.5,i/steps*35);const shade=.92+Math.sin(i*.39+j*1.7)*.035;const shoulder=Math.abs(q)>.86;colors.push((shoulder?.53:.59)*shade,(shoulder?.36:.38)*shade,(shoulder?.23:.21)*shade)}}
 for(let i=0;i<steps;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,b,a+1,b,b+1,a+1)}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();const road=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));road.receiveShadow=true;road.castShadow=false;scene.add(road);
 // thin pale boundary markers repeat down the course
 for(let s=0;s<total;s+=20){for(const sideDir of [-1,1]){const p=basisPos(s,sideDir*8.25);const mark=new THREE.Mesh(new THREE.BoxGeometry(.22,.38,.72),whiteMat);mark.position.set(p.x,p.y+.21,p.z);mark.rotation.y=Math.atan2(tangent(s).x,tangent(s).z);scene.add(mark)}}
}
// Course-side pines and scattered rocks. All scenery is lightweight low-poly geometry.
const trunkGeo=new THREE.CylinderGeometry(.22,.38,2.3,6),coneGeo1=new THREE.ConeGeometry(1.6,3.2,7),coneGeo2=new THREE.ConeGeometry(1.15,2.7,7),rockGeo=new THREE.DodecahedronGeometry(1,0);
let seed=18491;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(let i=0;i<190;i++){
 const s=rand()*total,sideDir=rand()<.5?-1:1,offset=12+rand()*56,p=basisPos(s,sideDir*offset),scale=.65+rand()*1.15;
 const tree=new THREE.Group();const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.y=1.15;trunk.scale.setScalar(scale);trunk.castShadow=true;tree.add(trunk);
 const foliage=new THREE.Mesh(coneGeo1,rand()>.5?pineMat:pineLight);foliage.position.y=3.05;foliage.scale.setScalar(scale);foliage.castShadow=true;tree.add(foliage);const top=new THREE.Mesh(coneGeo2,pineMat);top.position.y=4.35;top.scale.setScalar(scale*.78);top.castShadow=true;tree.add(top);tree.position.set(p.x,groundHeight(p.x,p.z),p.z);tree.rotation.y=rand()*6.28;scene.add(tree);
 if(i%3===0){const r=new THREE.Mesh(rockGeo,darkDirt);r.scale.set(.7+rand()*1.7,.4+rand()*.5,.7+rand()*1.5);r.position.set(p.x+(rand()-.5)*7,groundHeight(p.x,p.z)+.3,p.z+(rand()-.5)*7);r.rotation.set(rand(),rand()*3,rand());r.castShadow=true;scene.add(r)}
}
// Small start gantry, course flags and ramp markers.
function addArch(s){const p=route(s),t=tangent(s),yaw=Math.atan2(t.x,t.z),g=new THREE.Group();const postGeo=new THREE.BoxGeometry(.48,6,.55);for(const x of [-9,9]){const post=new THREE.Mesh(postGeo,blackMat);post.position.set(x,3,0);post.castShadow=true;g.add(post);const stripe=new THREE.Mesh(new THREE.BoxGeometry(.55,.7,.62),limeMat);stripe.position.set(x,5.55,0);g.add(stripe)}const bar=new THREE.Mesh(new THREE.BoxGeometry(18,.5,.7),limeMat);bar.position.y=5.8;g.add(bar);const label=new THREE.Mesh(new THREE.BoxGeometry(7,1.25,.25),blackMat);label.position.set(0,5.8,.43);g.add(label);g.position.copy(p);g.rotation.y=yaw;scene.add(g)}
addArch(0);
const jumpSpots=[total*.14,total*.38,total*.63,total*.84];
for(const s of jumpSpots){const p=route(s),t=tangent(s),yaw=Math.atan2(t.x,t.z);const ramp=new THREE.Mesh(new THREE.BoxGeometry(9,1.15,7),darkDirt);ramp.position.copy(p);ramp.position.y+=.5;ramp.rotation.set(-.12,yaw,0);ramp.castShadow=true;ramp.receiveShadow=true;scene.add(ramp);const lip=new THREE.Mesh(new THREE.BoxGeometry(9,1.2,.7),dirtMat);lip.position.copy(p);lip.add;lip.position.y+=1.05;lip.rotation.y=yaw;scene.add(lip)}
// A floating, unlit distance beacon and course pennants for readable landmarks.
for(let i=0;i<12;i++){const s=total*i/12,p=basisPos(s,12.4),t=tangent(s);const flag=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,4.6,5),metalMat);pole.position.y=2.3;flag.add(pole);const cloth=new THREE.Mesh(new THREE.BoxGeometry(1.5,.8,.06),i%2?limeMat:yellowMat);cloth.position.set(.7,4.15,0);flag.add(cloth);flag.position.copy(p);flag.rotation.y=Math.atan2(t.x,t.z);scene.add(flag)}

function tubeBetween(parent,a,b,r,material,radial=7){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),radial),material);mesh.position.copy(va.add(vb).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;parent.add(mesh);return mesh}
function buildBike(bodyColor,number){const g=new THREE.Group();const bodymat=mat(bodyColor,.4,.06),trim=number===1?limeMat:helmetMat;
 // Wheels and hubs
 const wheels=[];for(const z of [-1.05,1.02]){const wheel=new THREE.Group();const tire=new THREE.Mesh(new THREE.TorusGeometry(.45,.115,8,18),rubberMat);tire.rotation.y=Math.PI/2;wheel.add(tire);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.22,10),metalMat);hub.rotation.z=Math.PI/2;wheel.add(hub);for(let k=0;k<6;k++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.025,.82,.035),metalMat);spoke.rotation.z=k*Math.PI/3;wheel.add(spoke)}wheel.position.set(0,.48,z);g.add(wheel);wheels.push(wheel)}
 // Compact motocross chassis, plastics, forks and exhaust
 tubeBetween(g,[0,.65,-.88],[0,1.12,-.25],.065,metalMat);tubeBetween(g,[0,1.12,-.25],[0,.79,.78],.07,metalMat);tubeBetween(g,[0,.65,-.88],[0,.78,.78],.052,bodymat);tubeBetween(g,[0,.78,.78],[0,1.17,.7],.055,metalMat);tubeBetween(g,[0,1.12,-.25],[0,1.32,.22],.075,bodymat);tubeBetween(g,[-.25,1.12,-.25],[.25,1.12,-.25],.045,blackMat);
 tubeBetween(g,[0,1.18,.7],[0,.54,1.02],.04,metalMat);tubeBetween(g,[0,1.18,.7],[0,.65,.84],.045,metalMat);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.75),blackMat);seat.position.set(0,1.38,-.15);seat.rotation.x=-.1;g.add(seat);
 const frontFender=new THREE.Mesh(new THREE.BoxGeometry(.39,.11,.8),bodymat);frontFender.position.set(0,1.04,1.17);frontFender.rotation.x=-.2;g.add(frontFender);const rearFender=new THREE.Mesh(new THREE.BoxGeometry(.4,.1,.68),bodymat);rearFender.position.set(0,1.25,-.92);rearFender.rotation.x=.16;g.add(rearFender);
 const tank=new THREE.Mesh(new THREE.BoxGeometry(.46,.37,.65),bodymat);tank.position.set(0,1.29,.25);tank.rotation.x=-.1;g.add(tank);const numberPlate=new THREE.Mesh(new THREE.BoxGeometry(.47,.47,.12),trim);numberPlate.position.set(0,1.45,.76);numberPlate.rotation.x=-.15;g.add(numberPlate);
 tubeBetween(g,[-.56,1.42,.63],[.56,1.42,.63],.045,blackMat);const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.085,.12,.85,8),metalMat);exhaust.rotation.x=Math.PI/2;exhaust.position.set(.29,.98,-.58);g.add(exhaust);
 // Rider: articulated-looking suit, boots, arms and full-face helmet
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.24,.46,4,7),bodymat);torso.position.set(0,1.86,.02);torso.rotation.x=.27;torso.castShadow=true;g.add(torso);
 const bib=new THREE.Mesh(new THREE.BoxGeometry(.43,.39,.08),trim);bib.position.set(0,1.88,.25);bib.rotation.x=.27;g.add(bib);
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),helmetMat);helmet.position.set(0,2.35,.25);helmet.scale.set(1,1.08,1.05);helmet.castShadow=true;g.add(helmet);const visor=new THREE.Mesh(new THREE.BoxGeometry(.35,.11,.16),blackMat);visor.position.set(0,2.31,.49);g.add(visor);
 tubeBetween(g,[-.2,1.98,.08],[-.38,1.66,.66],.1,bodymat);tubeBetween(g,[.2,1.98,.08],[.38,1.66,.66],.1,bodymat);
 tubeBetween(g,[-.18,1.65,-.18],[-.32,1.22,-.46],.12,blackMat);tubeBetween(g,[.18,1.65,-.18],[.32,1.22,-.46],.12,blackMat);tubeBetween(g,[-.32,1.22,-.46],[-.2,.95,-.76],.13,bodymat);tubeBetween(g,[.32,1.22,-.46],[.2,.95,-.76],.13,bodymat);
 g.userData.wheels=wheels;g.userData.bodyColor=bodyColor;return g}
const player=buildBike(0xe54529,1);scene.add(player);
const rivals=[buildBike(0x2677b1,2),buildBike(0xf1ad24,3),buildBike(0xd7ded3,4)];rivals.forEach(b=>scene.add(b));
const riders=[{bike:player,dist:0,lateral:0,vel:0,ai:false},{bike:rivals[0],dist:-15,lateral:-2,vel:24,ai:true},{bike:rivals[1],dist:-36,lateral:2,vel:22.5,ai:true},{bike:rivals[2],dist:-55,lateral:-1,vel:25,ai:true}];
// Number markings on each rider's front plate
for(let i=0;i<riders.length;i++){const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#111';c.font='900 90px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),64,68);const texture=new THREE.CanvasTexture(canvas);const sticker=new THREE.Mesh(new THREE.PlaneGeometry(.31,.31),new THREE.MeshBasicMaterial({map:texture,transparent:true}));sticker.position.set(0,1.45,.84);riders[i].bike.add(sticker)}

const input={gas:false,brake:false,left:false,right:false};let phase='ready',raceTime=0,airLeft=0,airDuration=0,airPeak=0,lastRideDist=0,toastTimer=0,camReady=false,soundOn=false,audioCtx=null,engineOsc=null,engineGain=null;
const hud=document.querySelector('#hud'),startOverlay=document.querySelector('#startOverlay'),pauseOverlay=document.querySelector('#pauseOverlay'),finishOverlay=document.querySelector('#finishOverlay');
const timeText=document.querySelector('#timeText'),speedNum=document.querySelector('#speedNum'),speedBar=document.querySelector('#speedBar'),progressBar=document.querySelector('#progressBar'),placeText=document.querySelector('#placeText'),lapText=document.querySelector('#lapText'),toast=document.querySelector('#toast'),gearText=document.querySelector('#gearText');
function fmtTime(t){const m=Math.floor(t/60),s=t%60;return `${String(m).padStart(2,'0')}:${s.toFixed(1).padStart(4,'0')}`}
function showToast(text){toast.textContent=text;toast.classList.add('on');toastTimer=1.35}
function setPhase(next){phase=next;}
function beginRide(){if(phase==='running')return;phase='running';raceTime=0;lastRideDist=0;airLeft=0;riders.forEach((r,i)=>{r.dist=i===0?0:[-15,-36,-55][i-1];r.vel=i===0?0:[24,22.5,25][i-1];r.lateral=i===0?0:[-2,2,-1][i-1]});player.userData.wheels.forEach(w=>w.rotation.x=0);startOverlay.classList.add('hidden');pauseOverlay.classList.add('hidden');finishOverlay.classList.add('hidden');hud.classList.add('show');}
function pauseRide(){if(phase!=='running')return;phase='paused';pauseOverlay.classList.remove('hidden');input.gas=input.brake=input.left=input.right=false;document.querySelectorAll('.control-btn').forEach(b=>b.classList.remove('pressed'))}
function resumeRide(){if(phase!=='paused')return;phase='running';pauseOverlay.classList.add('hidden')}
function finishRide(){phase='finished';hud.classList.remove('show');document.querySelector('#finishTime').textContent=fmtTime(raceTime);const place=Number(placeText.textContent.slice(0,2));document.querySelector('#finishTitle').textContent=place===1?'PODIUM FINISH!':'RACE COMPLETE';finishOverlay.classList.remove('hidden')}
document.querySelector('#startBtn').addEventListener('click',beginRide);document.querySelector('#resumeBtn').addEventListener('click',resumeRide);document.querySelector('#againBtn').addEventListener('click',beginRide);document.querySelector('#pauseBtn').addEventListener('click',()=>phase==='running'?pauseRide():phase==='paused'?resumeRide():null);
function setControl(key,on){input[key]=on;const el=document.querySelector(`[data-control="${key}"]`);if(el)el.classList.toggle('pressed',on)}
for(const button of document.querySelectorAll('[data-control]')){const key=button.dataset.control;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);setControl(key,true)});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,e=>{e.preventDefault();setControl(key,false)})}
const keyMap={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
addEventListener('keydown',e=>{if(keyMap[e.code]){e.preventDefault();setControl(keyMap[e.code],true)}if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(phase==='running')pauseRide();else if(phase==='paused')resumeRide()}});
addEventListener('keyup',e=>{if(keyMap[e.code]){e.preventDefault();setControl(keyMap[e.code],false)}});addEventListener('blur',()=>{input.gas=input.brake=input.left=input.right=false});
document.querySelector('#soundBtn').addEventListener('click',()=>{soundOn=!soundOn;document.querySelector('#soundBtn').textContent=soundOn?'♫':'♪';if(soundOn){try{audioCtx??=new AudioContext();engineOsc??=audioCtx.createOscillator();engineGain??=audioCtx.createGain();const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;engineOsc.type='sawtooth';engineOsc.frequency.value=62;engineGain.gain.value=0;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start();audioCtx.resume()}catch{soundOn=false}}else if(engineGain)engineGain.gain.setTargetAtTime(0,audioCtx.currentTime,.08)});
function placeBike(bike,distance,lateral,lean=0,air=0){const base=basisPos(distance,lateral),tan=tangent(distance),p=route(distance);base.y=p.y+air;const yaw=Math.atan2(tan.x,tan.z);bike.position.copy(base);bike.rotation.set(0,yaw,lean);bike.userData.wheels.forEach(w=>{w.rotation.x-=distance===undefined?0:(bike===player?player.userData.speed:25)/.45*.016});}
player.userData.speed=0;
function placeRiders(dt){for(let i=1;i<riders.length;i++){const r=riders[i];const wobble=Math.sin(r.dist*.035+i)*.35;r.lateral+=(Math.sin(r.dist*.012+i*4)*1.8-r.lateral)*Math.min(1,dt*.45);const before=r.dist;r.dist+=r.vel*dt;r.vel=23.5+Math.sin(r.dist*.004+i*1.7)*2.2;placeBike(r.bike,r.dist,r.lateral+wobble,Math.sin(r.dist*.045+i)*.06,0);r.bike.userData.wheels.forEach(w=>w.rotation.x-=r.vel*dt/.45)}}
function frame(dt){const r=riders[0],speed=r.vel;
 if(phase==='running'){
  raceTime+=dt;
  const throttle=input.gas?1:0,brake=input.brake?1:0,steer=(input.right?1:0)-(input.left?1:0);
  const off=Math.max(0,Math.abs(r.lateral)-5.7);const engine=throttle*(11.8*(1-Math.min(.55,speed/68)));const drag=1.5+speed*.045+(off>0?4+off*1.6:0);r.vel=Math.max(0,Math.min(35.5,speed+(engine-brake*23-drag)*dt));
  const old=r.dist;r.dist+=r.vel*dt;const steerPower=(4.4+speed*.19)*steer;r.lateral+=steerPower*dt;r.lateral*=Math.max(0,1-dt*(steer===0?1.1:.14));r.lateral=THREE.MathUtils.clamp(r.lateral,-9.5,9.5);
  if(airLeft>0)airLeft=Math.max(0,airLeft-dt);
  for(const jump of jumpSpots){if(old<jump&&r.dist>=jump&&Math.abs(r.lateral)<5.4&&r.vel>13){airDuration=THREE.MathUtils.clamp(.72+r.vel*.012,.9,1.2);airPeak=THREE.MathUtils.clamp(1.5+r.vel*.075,2.1,4.1);airLeft=airDuration;showToast('NICE AIR  +250');break}}
  if(airLeft>0&&airDuration>0&&airLeft<.12)showToast('CLEAN LANDING');
  if(r.dist>=total){r.dist=total;finishRide()}
 }
 const air=airLeft>0&&airDuration>0?Math.sin((airLeft/airDuration)*Math.PI)*airPeak:0;const spd=r.vel;
 placeBike(player,r.dist,r.lateral,-(input.right?1:0)*.19+(input.left?1:0)*.19+Math.sin(r.dist*.035)*.025,air);
 player.userData.speed=spd;
 const tan=tangent(r.dist),pos=player.position;const desired=pos.clone().addScaledVector(tan,-10).add(new THREE.Vector3(0,5.2,0));if(!camReady){camera.position.copy(desired);camReady=true}else camera.position.lerp(desired,1-Math.exp(-dt*3.2));const target=pos.clone().addScaledVector(tan,4).add(new THREE.Vector3(0,1.15,0));camera.lookAt(target);
 placeRiders(dt);
 if(phase==='running'){
  speedNum.textContent=Math.round(spd*3.6);speedBar.style.width=`${Math.min(100,spd/35.5*100)}%`;progressBar.style.width=`${Math.min(100,r.dist/total*100)}%`;timeText.textContent=fmtTime(raceTime);lapText.innerHTML=r.dist>=total?'01<span style="color:#d5ff45"> / 01</span>':'01<span style="color:#d5ff45"> / 01</span>';
  const position=1+riders.slice(1).filter(other=>other.dist>r.dist).length;placeText.innerHTML=`${String(position).padStart(2,'0')}<span style="font-size:13px;color:#cdd5cc"> / 04</span>`;gearText.textContent=spd<.5?'N':String(Math.min(6,Math.floor(spd/6)+1));
  if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.remove('on')}
  if(soundOn&&engineGain&&audioCtx){engineOsc.frequency.setTargetAtTime(58+spd*3.4,audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(input.gas?.025:spd>.5?.008:0,audioCtx.currentTime,.12)}
 }
}
let previous=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-previous)/1000||.016);previous=now;frame(dt);renderer.render(scene,camera)}requestAnimationFrame(animate);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
// Set a cinematic stationary establishing view before the first throttle input.
const startPoint=route(0),startTangent=tangent(0);player.position.copy(startPoint);player.position.y+=.08;player.rotation.y=Math.atan2(startTangent.x,startTangent.z);camera.position.copy(startPoint).addScaledVector(startTangent,-10).add(new THREE.Vector3(0,5.2,0));camera.lookAt(startPoint.clone().addScaledVector(startTangent,4).add(new THREE.Vector3(0,1,0)));camReady=true;
for(let i=0;i<riders.length;i++){const d=i===0?0:-20-i*12;placeBike(riders[i].bike,d,riders[i].lateral,0,0)}
