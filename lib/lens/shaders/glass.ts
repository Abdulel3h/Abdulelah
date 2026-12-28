/**
 * What the reader sees. BACK draws the frame around the glass: the world, soft
 * and a little dimmed (or the slot, on its way in or out of focus). GLASS
 * draws one word: its two halves, the kashida and the aperture as one body.
 * All lengths are canvas pixels, y down.
 */

const COMMON = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 vUv;out vec4 O;
uniform vec2 R;uniform float DPR,NI,DIM;
uniform sampler2D F,B,S,GN;
uniform vec2 FS;            // part of the world's film in use
uniform vec4 SR;uniform vec2 SS;  // the slot: its place on the frame, and the part of its film in use
uniform vec2 GO;uniform float GS;
vec3 lit(vec4 f){return f.rgb+f.a*NI*vec3(.85,.9,1.);}
vec4 film(vec2 p){return textureLod(F,clamp(vec2(p.x/R.x,1.-p.y/R.y),vec2(.001),vec2(.999))*FS,0.);}
vec3 sharp(vec2 p){return lit(film(p));}
vec3 soft(vec2 p){return textureLod(B,vec2(p.x/R.x,1.-p.y/R.y),0.).rgb;}
vec3 slot(vec2 p){vec2 u=(p-SR.xy)/SR.zw;return lit(textureLod(S,clamp(vec2(u.x,1.-u.y),vec2(.002),vec2(.998))*SS,0.));}
// identity up to 0.7, then a soft shoulder
vec3 tone(vec3 x){vec3 h=.7+.3*(1.-exp(-(x-.7)/.3));return mix(x,h,step(.7,x));}
vec3 finish(vec3 c,vec2 p){
 vec2 v=p/R-.5;c*=1.-.09*smoothstep(.10,.52,dot(v,v));
 c=pow(tone(max(c,0.)),vec3(1./2.2));
 float gr=texelFetch(GN,ivec2(p/GS+GO.xy)&255,0).r-.5;
 return c+gr*.034*(.45+.55*c.g)+(texelFetch(GN,ivec2(p+GO.yx)&255,0).gba-.5)*2./255.;}
`;

export const BACK = `${COMMON}
uniform sampler2D SB;uniform float SHOW,FOCUS,HY;
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 vec3 c=vec3(0.);
 if(SHOW<.999){c=soft(p);
  if(NI>.01&&p.y<HY)c+=film(p).a*.55*NI*vec3(.85,.9,1.);
  c*=DIM;}
 if(SHOW>.001){vec3 s=textureLod(SB,vec2(vUv),0.).rgb*DIM;
  if(FOCUS>.001)s=mix(s,slot(p),FOCUS);
  c=mix(c,s,SHOW);}
 O=vec4(finish(c,p),1.);}`;

export const GLASS = `${COMMON}
uniform sampler2D DA,DB;
uniform vec4 LA,LB;       // where a field's corner lies, its scale, 1 if there is one
uniform vec2 TA,TB;       // field sizes
uniform vec4 BAR;         // centre, half sizes; no bar when the half width is not positive
uniform vec4 AP;uniform float APR;uniform int KIND;uniform vec2 CELL; // aperture: centre, half sizes, radius, shape
uniform float OPEN,GAP,OWN; // open at all; what still stands between openings; how much of the slot's own film shows; at 0 the opening shows the world
uniform float STEM,THIN,ALPHA,HOLLOW,GAIN,SAT,MAG,HY,FACE,DAY;
uniform float OLD;  // 1 for a word that leaves with its own sky, which is the slot by then
uniform float SEAM; // what is left of the walls between openings
uniform float YM,EM,LEAVE;  // the row where the turned horizon crosses the word, the em, and what is left of the letters
uniform vec2 L;
uniform vec2 CUT;         // while the halves overlap: where one takes over from the other, and which side is the first's
vec3 field(sampler2D D,vec4 l,vec2 ts,vec2 p){
 if(l.w<.5)return vec3(1e4,0.,0.);
 vec2 t=(p-l.xy)/l.z,tc=clamp(t,vec2(.5),ts-.5);
 // well clear of the field nothing of it can be seen
 vec2 off=t-tc;if(dot(off,off)>1600.)return vec3(1e4,0.,0.);
 vec4 s=textureLod(D,tc/ts,0.);
 return vec3((s.x+length(t-tc))*l.z,s.yz);}
vec3 box(vec2 q,vec2 b,float r){
 r=min(r,min(b.x,b.y));vec2 u=abs(q)-b+r,uu=max(u,0.);float l=length(uu);
 vec2 g=l>0.?uu/l:(u.x>u.y?vec2(1.,0.):vec2(0.,1.));
 vec2 s=vec2(q.x<0.?-1.:1.,q.y<0.?-1.:1.);
 return vec3(l+min(max(u.x,u.y),0.)-r,g*s);}
vec3 join(vec3 a,vec3 b,float k){float h=clamp(.5+.5*(b.x-a.x)/k,0.,1.);vec3 r=mix(b,a,h);r.x-=k*h*(1.-h);return r;}
vec3 aperture(vec2 p){
 vec2 q=p-AP.xy;
 if(KIND==2){float l=length(q),w=mix(AP.z*.5,min(STEM,AP.z*.5),GAP),m=AP.z-w;
  // a ring whose hole closes as it grows
  float d=abs(l-m)-w;vec2 n=q/max(l,1e-3);return GAP<.001?vec3(l-AP.z,n):vec3(d,l<m?-n:n);}
 if(KIND==1){vec2 c=2.*AP.zw/CELL,i=clamp(floor((q+AP.zw)/c),vec2(0.),CELL-1.);
  vec2 o=q+AP.zw-(i+.5)*c;
  vec2 between=vec2(GAP-(1.-SEAM))*step(1.5,CELL);
  return box(o,c*.5-between,APR);}
 return box(q,AP.zw,APR);}
vec3 body(vec2 p,out float own){
 vec3 r=field(DA,LA,TA,p),b=field(DB,LB,TB,p);
 if(CUT.y!=0.){float t=smoothstep(-2.,2.,(p.x-CUT.x)*CUT.y/DPR);r=mix(b,r,t);}
 else r=b.x<r.x?b:r;
 if(BAR.z>0.)r=join(r,box(p-BAR.xy,BAR.zw,2.),DPR*1.5);
 r.x+=THIN;own=1e4;
 if(OPEN>.0){vec3 a=aperture(p);own=a.x;r=join(r,a,STEM*.9*min(1.,OPEN*4.)+.5);}
 return r;}
const vec3 LUM=vec3(.2126,.7152,.0722);
// a thick lens turns the world over: ground above the line, sky below it. True to scale at the line, wider away from it.
float turned(float y){
 float D=.344*EM,t=(y-YM)/D,far=t>0.?.80*HY:.62*(R.y-HY);
 float off=abs(t)*D*(1.+max(far/D-1.,0.)*abs(t));
 return t>0.?HY-min(off,HY*.94):HY+min(off,(R.y-HY)*.94);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 float own;vec3 s=body(p,own);float d=s.x,al=clamp(.5-d,0.,1.)*ALPHA*LEAVE;
 // the letters leave as the frame opens; the picture in the opening stays
 if(OPEN>0.)al=max(al,clamp(.5-own,0.,1.)*ALPHA);
 vec2 ld=L*R-p;vec2 l2=ld/max(length(ld),1.);
 // contact shadow: away from the sun, only near the body
 float shade=0.;
 if(al<1.&&HOLLOW<.5&&d<STEM*2.){float d2=d+dot(s.yz,l2)*STEM*.55;shade=mix(.11,.15,DAY)*smoothstep(STEM*1.15,-STEM*.9,d2)*ALPHA*LEAVE;}
 if(al<=0.){if(shade<=0.)discard;O=vec4(0.,0.,0.,shade);return;}
 // the line is glass until it begins to open, then it clears
 float win=own<=0.?smoothstep(0.,.14,OPEN):0.;
 float ins=max(-mix(d,own,win),0.);
 // as the walls between openings close, their rims go with them
 if(KIND==1&&win>0.&&SEAM<1.&&box(p-AP.xy,AP.zw,APR).x<own-.5)ins+=(1.-SEAM)*STEM*2.;
 float bv=HOLLOW>.5?clamp(STEM*.34,2.*DPR,15.*DPR):clamp(STEM*.14,1.5*DPR,8.*DPR);
 float e=clamp(1.-ins/bv,0.,1.);
 vec2 g=s.yz;g/=max(length(g),1e-3);
 float fc=dot(g,l2);
 vec2 dir=-g*e*e*min(STEM*.7,20.*DPR);
 vec2 sp=g*e*DPR*min(1.,STEM/(20.*DPR));
 vec3 c=vec3(0.);bool rim=e>0.;
 if(win<1.){
  vec2 q=vec2(R.x*.5,HY)+(p-vec2(R.x*.5,HY))/MAG+dir;
  if(HOLLOW<.5)q=vec2(p.x+dir.x,turned(p.y)+dir.y);
  if(OLD>.5)c=slot(q);
  else{c=sharp(q);if(rim){c.r=sharp(q-sp).r;c.b=sharp(q+sp).b;}}
  float y=dot(c,LUM);
  c=max(mix(vec3(y),c,SAT),0.)*GAIN*vec3(.985,1.,1.014);
  if(HOLLOW<.5){
   // the ground is the darker half, so the line between them is sharp; and no point is as light as what lies behind it
   float low=smoothstep(-DPR,DPR,q.y-HY);
   c*=mix(vec3(1.),mix(vec3(.80,.94,1.08),vec3(.58,.54,.47),low),DAY);
   c*=1.+.8*NI*(1.-low);
   float most=dot(soft(p),LUM)*DIM*.50;c*=mix(1.,min(1.,most/max(dot(c,LUM),1e-4)),DAY);
  }
  // at night the slab holds a little of the sky's cool light
  c+=vec3(.0052,.0072,.0125)*NI*FACE;
  c*=1.+.035*smoothstep(.75,0.,length(ld)/R.y);
 }
 if(win>0.){
  // an opening is a window, not a lens: the right way up and as it is. With no film of its own it shows the world
  vec2 q=p+dir*.8;vec3 w=vec3(0.);
  if(OWN>0.){w=slot(q);if(rim){w.r=slot(q-sp).r;w.b=slot(q+sp).b;}}
  // a scene that was still being made ready comes up out of the sky
  if(OWN<.999){vec3 v=sharp(q);if(rim){v.r=sharp(q-sp).r;v.b=sharp(q+sp).b;}w=mix(v,w,OWN);}
  c=mix(c,w*mix(1.,1.04,e),win);
 }
 if(rim){
  // the rim mirrors a little of the soft surroundings
  float fr=e*e*e;c=mix(c,(OLD>.5?slot(p):soft(p+g*STEM*3.))*mix(1.10,.96,DAY),fr*mix(.30,.05,DAY));
  // the wall that faces away from the light is seen through the slab, dim and as deep as the glass
  float wall=smoothstep(0.,.35,e)*(1.-smoothstep(.72,1.,e))*smoothstep(.05,.85,-fc);
  c*=1.-wall*mix(.17,.10,NI);c+=vec3(.010,.013,.020)*wall*NI;
  c*=1.-.09*smoothstep(.1,1.,e)*smoothstep(.2,-.9,fc);
  float rw=clamp(STEM*.075,.62*DPR,1.35*DPR),line=smoothstep(rw,rw*.45,ins);
  // towards the sun a crisp light line; across from it a dim one, which by day is a shade instead
  float near=pow(smoothstep(.05,1.,fc),1.4),far=pow(smoothstep(.1,1.,-fc),1.4);
  c*=1.-line*DAY*(.30*far+.08*(1.-near));
  c+=line*(mix(.80,.56,DAY)*near+(1.-DAY)*(.20*far+.025));
 }
 // the opening is as deep as the slab: its edge shades the picture a little, most on the sun's side
 if(own<0.&&OPEN>0.)c*=1.-.15*win*exp(-ins/(STEM*.55))*(.55+.45*max(fc,0.))*FACE;
 // a hollow word is its rim alone, so after dark the rim carries a little light
 if(HOLLOW>.5){al*=smoothstep(0.,.45,e);c+=vec3(.078,.086,.112)*(1.-DAY)*e;}
 c=finish(c,p);
 O=vec4(c*al,al+shade*(1.-al));}`;
