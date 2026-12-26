import assert from 'node:assert/strict'
import {residentActors} from '../web/strips.js'
let vao,buffer,drawn
const bindings=new Map()
const gl={
  ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,createVertexArray:()=>({}),createBuffer:()=>({}),
  bindVertexArray:v=>{vao=v},bindBuffer:(target,b)=>{if(target===1)buffer=b},
  enableVertexAttribArray(){},bufferSubData(){},bufferData(){},
  vertexAttribPointer:(i,n,t,k,stride,at)=>bindings.set(i,{vao,buffer,stride,at}),
  drawElements:()=>{drawn=vao}
}
const calls=[]
const mesh=residentActors(gl,'main',128,base=>{
  calls.push(base)
  gl.bindBuffer(gl.ARRAY_BUFFER,'extra')
  gl.vertexAttribPointer(7,4,0,false,8,base*8)
})
for(const first of [4000,4000,4023,100,0,2900]){
  mesh.update(new Uint32Array([first,first+1,first+2]),null,first,first+3)
  mesh.draw(false)
  const a=bindings.get(0),b=bindings.get(7)
  assert.equal(a.vao,drawn)
  assert.equal(b.vao,drawn)
  assert.equal(a.at/24,b.at/8)
  assert.equal(b.buffer,'extra')
  assert.ok(a.at/24<=first)
}
assert.deepEqual(calls,[2976,2999,0,2900])
const legacy=residentActors(gl,'main',128)
legacy.update(new Uint32Array([0,1,2]),null,0,3)
legacy.draw(true)
assert.equal(bindings.get(0).vao,drawn)
console.log('PASS aligned auxiliary stream, stable base reuse and legacy binding')
