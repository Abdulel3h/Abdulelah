/**
 * The horizon view: the Najd plain under Riyadh's sun. Linear light out; the stars
 * go into alpha, so that only what is in focus shows them.
 * y runs down the frame; HOR is where the plain begins.
 */
export const SKY = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 vUv;out vec4 O;
uniform float ASP,PX,T,NI,GLOW,HOR,SKS;
uniform sampler2D NT;
uniform vec3 ZEN,HZN,GND,BAND,SUNC,LM;
uniform vec4 SUN;
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030)+.013);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.);}
float fb(vec2 p){return textureLod(NT,p,0.).r;}
// a hazy skyline; q.y is height above the horizon, in units of the tallest tower
float town(vec2 q,float a){
 float c=0.;
 for(float r=0.;r<2.;r++){float f=2.6+1.5*r,u=q.x*f+r*31.;float i=floor(u),v=u-i;
  float hh=h1(i+r*50.),cl=.5+.5*sin(i*.31+r*2.)*sin(i*.117+1.3);
  float H=.07+.42*hh*hh*cl;float in_=.04+.22*h1(i*1.9+r);
  c=max(c,smoothstep(0.,a*f*1.4,min(v-in_,1.-in_*.6-v)+a*f*.7)*smoothstep(a,-a,q.y-H));}
 vec2 k=vec2(q.x-LM.x,q.y);float w=.150*(1.-.10*k.y);
 float t=smoothstep(a,-a,max(abs(k.x)-w,k.y-1.));
 float vy=(k.y-.70)/.30;float vo=smoothstep(-a,a,min(.108*sqrt(clamp(vy,0.,1.))-abs(k.x),.945-k.y));
 c=max(c,t*(1.-vo));
 k=vec2(q.x-LM.y,q.y);t=smoothstep(a,-a,max(abs(k.x)-.125*pow(max(1.-k.y/.88,0.),.80),k.y-.88));t=max(t,smoothstep(a,-a,length(k-vec2(0.,.70))-.050));
 c=max(c,t);
 k=vec2(q.x-LM.z,q.y);float wl=mix(.085,.120,smoothstep(0.,.45,k.y))-.075*smoothstep(.45,1.,k.y),wr=mix(.120,.090,smoothstep(0.,.6,k.y))-.03*smoothstep(.6,1.,k.y);
 t=smoothstep(a,-a,max(max(-k.x-wl,k.x-wr),k.y-.92-.5*k.x));c=max(c,t);
 return c;}
void main(){
 float y=1.-vUv.y,x=(vUv.x-.5)*ASP,sx=(SUN.x-.5)*ASP,px=PX;
 vec2 sd=vec2(x-sx,y-SUN.y);float sr=length(sd);
 float el=max(HOR-y,0.)/HOR;
 float air=exp(-el*el*2.2-el*1.55);
 vec3 c=mix(ZEN,HZN,air);float star=0.;
 c+=BAND*exp(-el*13.);
 float hz=fb(vec2(x*.16+T*.0008,y*1.3))-.5;c*=1.+hz*.05*smoothstep(0.,.35,el);
 if(NI>.01&&y<HOR){vec2 g=vec2(x,y)*58.;vec2 i=floor(g);float s=h2(i+7.);
  if(s>.88){vec2 q=vec2(h2(i+1.3),h2(i+9.1))*.7+.15;float r=length(g-i-q)/58.*900.;
   star=(.75+.25*sin(T*(.3+s)+s*90.))*exp(-r*r*1.1)*(pow((s-.88)*8.3,4.)*.9+.05)*smoothstep(.06,.4,el);}}
 float e2=length(sd*vec2(.72,1.15));
 c+=SUNC*SUN.w*(.30*exp(-e2*3.6)+.34*exp(-sr*13.)+.22*exp(-sr*40.));
 c=mix(c,SUNC*1.25+.12,smoothstep(SUN.z+px*2.2,SUN.z-px*2.2,sr)*step(.02,SUN.w));
 vec3 hc=mix(ZEN,HZN,.97)+BAND+SUNC*SUN.w*.30*exp(-abs(sd.x)*3.);
 float up=HOR-y;
 if(up>-.004&&up<.06){
  float H=.047*SKS;vec2 q=vec2(x,up)/H;float a=px/H*.75;
  float m=town(q,a);vec3 bc=mix(ZEN*.55+GND*.25,hc*.86,mix(.52,.80,clamp(1.-q.y*1.2,0.,1.))*(1.-.62*NI));
  if(NI>.01){vec2 g=vec2(x,up)/px/vec2(2.6,3.2);vec2 i=floor(g),f=fract(g)-.5;float s=h2(i+3.);
   bc+=NI*step(.90,s)*vec3(1.,.66,.34)*(.25+.9*h2(i+11.))*smoothstep(.55,.2,length(f));}
  c=mix(c,bc,m*.88);star*=1.-m;}
 float g=y-HOR;
 if(g>-px){
  float gm=smoothstep(-px*.6,px*.6,g),gd=clamp(g/(1.-HOR),0.,1.);
  float pr=1./(gd+.035);
  float sand=(fb(vec2(x*pr*.22,pr*.55))-.5)*.10*smoothstep(0.,.25,gd)+(fb(vec2(x*2.3,gd*5.+x*.2))-.5)*.07*gd;
  // the plain has depth: ripples that close up towards the horizon, and long streaks along it
  float deep=1./(gd+.055),near=smoothstep(.015,.22,gd);
  float wave=fb(vec2(x*deep*.10+.3,deep*.9))-.5;
  float rip=fb(vec2(x*deep*.34+wave*.12,deep*2.3+wave*.5))-.5;
  sand+=(rip*.20+wave*.13)*near*(1.-.35*gd);
  vec3 gc=GND*(1.04-.22*gd)*(1.+sand);
  gc=mix(gc,mix(GND,hc,.55),exp(-gd*16.)*.75);
  gc=mix(gc,ZEN*GND*2.,.12*gd);
  float st=exp(-pow(sd.x/(.05+.30*gd),2.))*exp(-gd*2.6);
  gc+=SUNC*vec3(1.,.70,.46)*GLOW*st*(.24+sand*1.2)+BAND*.25*exp(-gd*9.);
  c=mix(c,gc,gm);}
 O=vec4(max(c,0.),star);}`;
