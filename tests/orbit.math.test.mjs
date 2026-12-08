import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Euler, MathUtils, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Raycaster, Vector3 } from 'three';
import { faceDisc } from '../src/animations/facing.ts';
import { advance, createMotion, destination, go } from '../src/animations/swipe.ts';
import { railIndex, railOffset, railX, sampleRail } from '../src/animations/spline.ts';
import { buildDiscGeometry, dimensions } from '../src/three/geometry/dvd.ts';

test('the desktop spline honors the recorded anchors and is continuous along the rail', () => {
  const anchors=[[-.09,.71,.5],[.075,.678,.68],[.262,.628,.76],[.5,.487,1],[.826,.266,1.15],[1.30,-.15,1.54]];
  anchors.forEach(([x,y,scale],i)=>{
    const value=sampleRail(i-3,1914/900);
    assert.ok(Math.abs(value.x-x)<1e-8);
    assert.ok(Math.abs(value.y-y)<1e-8);
    assert.ok(Math.abs(value.scale-scale)<1e-8);
    const before=sampleRail(i-3-.0001,1914/900);
    const after=sampleRail(i-3+.0001,1914/900);
    assert.ok(Math.abs(before.x-after.x)<.001 && Math.abs(before.scale-after.scale)<.001);
  });
});
test('a dragged hub follows the pointer across fractional desktop and mobile rail slots', () => {
  for (const aspect of [1914 / 900, 768 / 859, 390 / 589]) {
    const picked = 3;
    const start = railX(1, aspect);
    for (const delta of [-.27, -.14, 0, .09, .17]) {
      const x = start + delta;
      const relative = railIndex(x, aspect, picked - 5, picked);
      assert.ok(Math.abs(sampleRail(relative, aspect).x - x) < .00002);
    }
    assert.equal(railIndex(-10, aspect, picked - 5, picked), picked - 5);
    assert.equal(railIndex(10, aspect, picked - 5, picked), picked);
  }
});
test('the first DVD follows the last and wraps outside the visible shelf', () => {
  assert.ok(Math.abs(railOffset(0, 5, 6) - 1) < 1e-9);
  assert.ok(Math.abs(railOffset(5, 6, 6) + 1) < 1e-9);
  assert.equal(sampleRail(railOffset(0, 3.649, 6), 1914 / 900).opacity, 0);
  assert.equal(sampleRail(railOffset(0, 3.651, 6), 1914 / 900).opacity, 0);
});
test('a ray crosses the real DVD hole but intersects the plastic hub and printed face', () => {
  const kit=buildDiscGeometry(128);
  const paint=new MeshBasicMaterial();
  const face=new Mesh(kit.geometry.face,paint);
  const hub=new Mesh(kit.geometry.hub,paint);
  face.matrixWorld = new Matrix4();hub.matrixWorld = new Matrix4();
  const ray = x => new Raycaster(new Vector3(x,0,2),new Vector3(0,0,-1));
  assert.equal(ray(0).intersectObjects([face,hub]).length,0);
  assert.ok(ray(dimensions.hole+.01).intersectObject(hub).length);
  assert.ok(ray(.4).intersectObject(face).length);
  kit.dispose();paint.dispose();
});

test('quaternion facing stays tilted and continuous across every index',()=>{
  const expected=new Quaternion().setFromEuler(new Euler(...[-24,-30,23].map(MathUtils.degToRad),'YXZ'));
  assert.ok(faceDisc(0,new Quaternion()).angleTo(expected)<1e-6);
  const normal = new Vector3(0,0,1);
  let previous = faceDisc(-3,new Quaternion());
  for(let i=1;i<=500;i++){
    const next=faceDisc(-3+i/100,new Quaternion());
    assert.ok(previous.angleTo(next)<.02);
    assert.ok(normal.clone().applyQuaternion(next).z>.4);
    previous=next;
  }
});

test('a second swipe hands off from the already-rendered position',()=>{
  const motion=createMotion(2);
  go(motion,4);
  advance(motion,motion.startedAt+.12);
  const handoff=motion.position;
  assert.ok(handoff>2 && handoff<4);
  motion.position=handoff+.34;
  const interrupted=motion.position;
  go(motion,destination(interrupted,8));
  assert.equal(motion.origin,interrupted);
  assert.equal(motion.target,4);
  advance(motion,motion.startedAt+2);
  assert.equal(motion.position,4);
  assert.equal(motion.phase,'idle');
});
