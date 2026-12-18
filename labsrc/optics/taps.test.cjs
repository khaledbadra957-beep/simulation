// Use the same Three.js raycaster as SimKit, without requiring a WebGL context.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../../vendor/three.min.js');
const source=fs.readFileSync(__dirname+'/lab.js','utf8');
function extract(first,last){
 const start=source.indexOf('function '+first+'(');
 const end=source.indexOf('function '+last+'(',start);
 assert.ok(start>=0&&end>start);
 return source.slice(start,end);
}
const {labelTarget,boundaryParts}=vm.runInNewContext(
 extract('labelTarget','benchOverlay')+extract('boundaryParts','opticalStage')+
 '({labelTarget,boundaryParts})');

function pick(group,camera,x,y){
 const ray=new T.Raycaster();
 camera.updateMatrixWorld();
 group.updateMatrixWorld();
 ray.setFromCamera(new T.Vector2(x,y),camera);
 return ray.intersectObjects(group.children,true)[0]?.object.userData.part;
}

test('Air, glass and the incident beam can be tapped independently',()=>{
 const rig=new T.Group(),camera=new T.PerspectiveCamera(90,1,.1,100);
 camera.position.z=5;
 boundaryParts(T,rig,{rays:[{points:[[-2,2],[0,0],[1,-3]]}]});
 assert.equal(pick(rig,camera,.4,.4),'from');
 assert.equal(pick(rig,camera,.4,-.4),'to');
 assert.equal(pick(rig,camera,-.2,.2),'incident');
 assert.equal(pick(rig,camera,.98,.8),undefined);
});

test('Focus labels keep the same touch area through an orbit and zoom',()=>{
 const rig=new T.Group(),camera=new T.PerspectiveCamera(50,2,.1,100);
 const tag=labelTarget(T,rig,'2F');
 tag.userData.rect={w:800,h:400,x:600,y:100,width:30,height:28};
 for(const position of [[0,0,8],[-5,3,2],[1,4,20]]){
  camera.position.set(...position);
  camera.lookAt(0,0,0);
  assert.equal(pick(rig,camera,.5,.5),'2F');
  assert.equal(pick(rig,camera,.55,.5),'2F');
  assert.equal(pick(rig,camera,.59,.5),undefined);
 }
 tag.userData.rect=null;
 assert.equal(pick(rig,camera,.5,.5),undefined);
});
