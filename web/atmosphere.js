// Exponentially thinning air above a horizontal datum. Density below it
// stays constant. Endpoints and scale height use the same world units.
export function opticalLength(a,b,distance,height){
  if(![a,b,distance,height].every(Number.isFinite)||height<=0||distance<0)throw RangeError('Atmosphere segment')
  const lo=Math.min(a,b)/height, hi=Math.max(a,b)/height
  if(hi<=0)return distance
  const bottom=Math.max(0,lo),span=hi-bottom
  const mean=span<1e-4?1-span*.5+span*span/6:-Math.expm1(-span)/span
  return distance*(lo<0?(-lo+hi*mean)/(hi-lo):Math.exp(-bottom)*mean)
}

// Callers supply a periodic noise texture and the accumulated horizontal
// displacement of the weather. No screen coordinates or frame counters.
export const atmosphereGLSL=`
float opticalLength(float a,float b,float distanceM,float height){
  float lo=min(a,b)/height,hi=max(a,b)/height;
  if(hi<=0.)return distanceM;
  float bottom=max(0.,lo),span=hi-bottom;
  float mean=span<.01?1.-span*(.5-span/6.):(1.-exp(-span))/span;
  return distanceM*(lo<0.?(-lo+hi*mean)/(hi-lo):exp(-bottom)*mean);
}
vec2 cloudPlane(vec3 pointM,vec3 direction,float altitude,vec2 drift,vec2 frequency){
  float rayLength=max(0.,altitude-pointM.z)/max(.09,direction.z);
  return (pointM.xy+direction.xy*rayLength-drift)*frequency;
}
float cloudMass(sampler2D noiseMap,vec2 coord,float amount){
  vec2 low=textureLod(noiseMap,coord,2.).rg;
  float p=.72*low.g+.28*low.r;
  float edge=mix(.63,.34,clamp(amount,0.,1.));
  return smoothstep(edge-.09,edge+.095,p);
}
vec3 skyScatter(vec3 source,vec3 air,float thickness){
  return mix(air,source,exp(-max(0.,thickness)));
}
`
