/** Two passes at a quarter of the film: the first also gathers the pixels it skips. */
export const BLUR = `#version 300 es
precision highp float;
in vec2 vUv;out vec4 O;
uniform sampler2D F;
uniform vec2 STEP;   // one step along the pass, in uv
uniform vec2 FINE;   // half a target pixel across it, in uv
uniform vec2 SUB;    // the part of the texture that is in use
void main(){
 vec2 top=SUB-abs(STEP)*.5-FINE;
 vec3 s=vec3(0.);float w=0.;
 for(int i=-6;i<=6;i++){float x=float(i),k=exp(-x*x*.085);vec2 at=vUv*SUB+STEP*x;
  s+=k*.5*(textureLod(F,clamp(at+FINE,FINE,top),0.).rgb+textureLod(F,clamp(at-FINE,FINE,top),0.).rgb);w+=k;}
 O=vec4(s/w,1.);}`;
