import assert from 'node:assert/strict'
import {opticalLength,atmosphereGLSL} from '../web/atmosphere.js'
assert.ok(atmosphereGLSL.includes('cloudPlane'))
let cases=0
for(const h of [2,17,125])for(const a of [-4,0,.001,8,100,430])for(const b of [-30,-1,0,1e-7,a,7,90,201]){
  const n=opticalLength(a,b,500,h)
  assert.ok(n>=0&&n<=500)
  assert.equal(n,opticalLength(b,a,500,h))
  const m=a+(b-a)*.31
  assert.ok(Math.abs(n-opticalLength(a,m,155,h)-opticalLength(m,b,345,h))<1e-8)
  let ref=0
  for(let i=0;i<16384;i++)ref+=Math.exp(-Math.max(0,a+(b-a)*(i+.5)/16384)/h)
  assert.ok(Math.abs(n-ref*500/16384)<.001)
  cases++
}
assert.throws(()=>opticalLength(0,1,1,0),RangeError)
assert.throws(()=>opticalLength(NaN,1,1,2),RangeError)
assert.equal(opticalLength(2,2,0,10),0)
console.log('PASS atmosphere quadrature, symmetry and segment additivity',cases)
