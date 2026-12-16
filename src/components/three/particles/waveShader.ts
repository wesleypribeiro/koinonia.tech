import { colors } from "../materials/palette";
export const waveVertex = /* glsl */ `
${colors}
attribute vec3 traits;
uniform vec2 size,mouse;
uniform float time,density,influence;
uniform bool portrait;
varying vec3 hue;
varying float glow;
vec2 curve(vec2 a, vec2 b, vec2 c,vec2 d,float t){
  float u=1.-t;
  return u*u*u*a+3.*u*t*(u*b+t*c)+t*t*t*d;
}
void main(){
  float strand=step(2.5,position.z);
  float g=mod(position.z,3.), v=position.y, s=traits.x, k=traits.y, dust=traits.z;
  v*=mix(1.,.056,strand);
  float drift=.004*sin(time*(.37+.045*g))*(1.+.22*v);
  float t=fract(position.x+time*(.018+g*.0015)+v*.003+drift);
  float f=time*.39;
  float depth=cos(v*2.7+t*14.+f*.4);
  float spread=v*(1.+dust*1.3);
  float twist=sin(t*11.-f+v*.5)*.012;
  vec2 q;
  if(portrait){
    if(t<.62){
      q=curve(vec2(-.1,.6+.11*v),vec2(.23,.54-.22*v),vec2(.27,1.+v*.07),vec2(.82,.72+.07*v),t/.62);
    }else{
      q=curve(vec2(.82,.72+.07*v),vec2(1.19,.53+v*.07),vec2(.97+v*.12,.2),vec2(.53,.08), (t-.62)/.38);
    }
    q.y+=.035*spread*cos(t*11.+g)+twist+g*.022;
    q.x+=spread*.036+g*.018;
  }else{
    if(t<.64){
      float u=t/.64;
      float x=u*.88-.07;
      float ridge=.793-.063*cos(x*14.8-.17)-.083*smoothstep(.39,.58,x);
      float fold=.809+.041*cos(x*12.5+.41)-.102*smoothstep(.26,.49,x);
      float y=mix(ridge,fold,.5-.5*cos(v*2.55));
      y+=.038*v+.034*sin(x*9.+v*2.2+f*.45)*sin(v*2.8);
      if(g==1.) y=.781+.062*cos(x*12.-2.47)+.018*sin(x*20.)+v*.012;
      if(g==2.) y=.86-.28*smoothstep(.22,.82,x)+v*.012;
      q=vec2(x,y);
      q.y+=twist+.004*depth+.039*spread*dust;
      float exitY=g<.5?.654:(g>1.5?.612:.704);
      q.y=mix(q.y,exitY+.03*spread+twist,smoothstep(.60,.81,x));
      q.x+=smoothstep(.66,.81,x)*(.014*spread+.008*sin(11.*t+f));
    }else{
      float u=(t-.64)/.36;
      vec2 start=vec2(.81,.654);
      vec2 a=curve(start,vec2(.983,.509),vec2(.937,.20),vec2(1.07,-.055),u);
      if(g==1.) a=curve(vec2(.81,.704),vec2(.96,.62),vec2(1.022,.385),vec2(1.065,.255),u);
      if(g==2.) a=curve(vec2(.81,.612),vec2(.973,.51),vec2(.91,.26),vec2(1.06,.054),u);
      q=a+vec2((.014+.065*u)*spread+.008*sin(11.*t+f),.03*spread+twist);
    }
  }
  float fade=smoothstep(.0,.093,1.-t);
  
  float lum=.48+.4*sin(t*32.-f+v*2.)+.12*sin(53.*v);
  float focus=pow(max(0.,1.-abs(v)),5.);
  float spark=pow(k,20.)*dust;
  glow=clamp(.1+.51*focus+.48*spark+.33*s+.14*sin(time*1.9+k*85.),0.,1.);
  // Distribuição estável de 65%, 20%, 10% e 5%, sem piscar entre cores.
  float tone=fract(s*17.43+k*43.81);
  hue=tone<.65?primary:(tone<.85?deep:(tone<.95?white:peach));
  hue*=tone>.95?1.4:(tone>.85?.59:1.);
  float power=mix(.32+.33*lum+.36*focus,.09+.66*k,.5*dust+.5*s);
  power*=mix(1.91,1.56,dust);
  if(portrait)power*=.58;
  else{
    power*=1.-.93*smoothstep(.83,.929,q.y)*(1.-smoothstep(.12,.33,q.x));
    power*=mix(.26,1.,smoothstep(.53,.75,q.y)+smoothstep(.8,.95,q.x)*.68);
    power*=1.-.69*smoothstep(.62,.73,q.x)*(1.-smoothstep(.83,.92,q.x));
  }
  if(strand>.5)power*=g<.5?.66:.41;
  if(!portrait) power*=1.-.83*(1.-smoothstep(.085,.21,q.y))*(1.-smoothstep(.94,1.,q.x));
  hue*=fade*power*(.49+.7*s+.45*spark);
  float px=clamp(size.x/1550.,.74,1.55)*density;
  float diameter=1.54+1.2*s+1.65*glow+.58*depth+spark*7.5+strand*1.3;
  #ifdef NEAR_FIELD
    vec2 diff=(q-(.5+.5*mouse))*size;
    float nearCursor=influence*exp(-dot(diff,diff)/5500.);
    q+=diff/size*(nearCursor*(.045+.22*dust)*s);
    float front=spark*(.5+.5*depth);
    diameter+=1.8*front;
    hue*=1.+.14*front+.085*nearCursor;
  #endif
  gl_PointSize=max(1.65,px*diameter);
  q+=mouse*(.003+.004*depth);
  gl_Position=vec4(q.x*2.-1.,1.-2.*q.y,.6+depth*.09,1.);
}`;
export const waveFragment = /* glsl */ `
varying vec3 hue;
varying float glow;
void main(){
  vec2 p=gl_PointCoord-.5;
  float d=dot(p,p);
  float core=exp(-28.*d);
  float halo=exp(-10.*d);
  gl_FragColor=vec4(hue*(core+glow*.46*halo),1.);
}`;
