import { colors } from "./palette";

export const vertex = /* glsl */ `
varying vec3 p,n;
void main(){
  p=position;
  n=normalMatrix*normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

const studio = /* glsl */ `
${colors}
varying vec3 p,n;
uniform float phase, strip;
uniform vec2 pointer;
uniform vec3 beam, arrival;
float bell(float a){return exp(-a*a);}
float spot(float x,float y,float w){return bell((x-y)/w);}
// A própria superfície das malhas limita a faixa de luz.
vec3 softbox(vec3 N){
  #ifdef FACETS
    float u=dot(p.xy,vec2(1.,-.28))+N.x*12.-strip;
    return white*.22*bell(u/11.)+primary*.16*bell(u/34.)
      +peach*.085*bell((u+20.)/6.);
  #else
    return vec3(0.);
  #endif
}
`;

// Os brilhos da borda e a luz acumulada na base da esfera são independentes.
// A banda clara do estúdio é deformada pelo vetor refletido na superfície.
export const crystal =
  studio +
  /* glsl */ `
void main(){
  vec3 N=normalize(n);
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float z=max(0.,N.z);
  float r=length(N.xy);
  float t=phase*.57+p.x*.004+p.y*.002;
  float a=atan(N.y,N.x)+.11*sin(t)+.075*pointer.x;
  float edge=pow(1.-z,3.);
  float v=N.y+.12*N.x+.05*sin(t)-.048*pointer.y;
  float arc=sin(3.*a+1.)*.043;
  float caustic=spot(r,.79+arc,.13)*(.5-.48*N.y);
  float top=bell((a-2.38)/.36);
  float right=bell((a+.76)/.43);
  vec3 c=deep*(.115+.33*r*r)+graphite*.07;
  c+=primary*(.16*bell((v+.41)*3.7)+.13*bell((v-.39)*9.));
  c+=primary*(caustic*1.14+.21*spot(r,.935,.033));
  c+=white*(edge*.75+.20*spot(r,.955,.014));
  c+=peach*top*(1.28*spot(r,.805,.089)+.24*spot(r,.97,.029));
  c+=white*right*(1.52*spot(r,.8,.074)+.54*spot(r,.92,.03));
  c+=primary*(.61*spot(R.y-.2*R.x,.86,.10)+.36*spot(R.x,-.91,.07))*r;
  #ifdef FACETS
    float cut=abs(R.x+.34*R.y+.15*sin(t));
    c+=light*(.27*spot(cut,.86,.031)+.23*spot(R.y,.93,.05))*r;
    c+=primary*.23*spot(R.y+.14*R.x,-.71,.072);
  #endif
  c+=light*.45*spot(r,.948,.013)*(.54+.46*cos(a*6.));
  // Corte dos refletores e contraste quente na borda voltada para a luz.
  float panel=smoothstep(.69,.73,r)*(1.-smoothstep(.91,.93,r));
  float warm=panel*(1.-smoothstep(.13,.18,abs(a-2.66)));
  c=mix(c,peach*.93+white*.07,warm*.91);
  c+=white*.61*panel*spot(a,2.49,.03);
  c+=white*.81*panel*spot(a,-.67,.066);
  c+=light*.36*spot(r,.89+.024*sin(a*6.),.014)*(.5+.5*cos(4.*a));
  c*=1.-.31*spot(r,.64+.056*sin(4.*a),.055);
  c+=white*.10*spot(r,.7,.038)*(.5+.5*cos(a*7.));
  vec2 delta=p.xy-arrival.xy;
  float received=arrival.z*exp(-dot(delta,delta)/1850.);
  c+=primary*received*(.14+.34*r)+white*received*.18*caustic;
  c+=softbox(N)*(.32+.78*r);
  gl_FragColor=vec4(c,.965);
}`;

// Distância ao eixo do traço em unidades do SVG.
export const conduit =
  studio +
  /* glsl */ `
float segment(vec2 q, vec2 end){
  return length(q-end*clamp(dot(q,end)/dot(end,end),0.,1.));
}
void main(){
  vec3 N=normalize(n);
  vec2 q=p.xy-vec2(-54.,2.5);
  float d;
  float u;
  #ifdef ARCS
    vec2 center=p.x<0.?vec2(2.48,2.82):vec2(2.16,-2.89);
    d=abs(length(p.xy-center)-(p.x<0.?185.:180.))/7.;
    u=p.y*.006+.3*sign(p.x);
  #else
    float branch=min(segment(q,vec2(155.,120.)),segment(q,vec2(175.,-100.)));
    d=min(abs(q.x),branch)/12.;
    u=length(q)*.006;
  #endif
  float f=phase*.67;
  float v=u+.053*sin(f)+dot(pointer,vec2(.032,.043));
  float fresnel=1.-abs(N.z);
  float focus=spot(d,.68,.105)+.44*spot(d,.46,.055);
  float gleam=spot(v,.49,.088)+.91*spot(v,-.23,.12)+.7*spot(v,1.1,.125);
  float band=spot(v,.65,.084)+spot(v,.17,.048);
  float rim=spot(d,.93,.075)+.55*spot(d,.61,.039);
  float flash=0.;
  #ifndef ARCS
    vec2 delta=p.xy-beam.xy;
    flash=beam.z*exp(-dot(delta,delta)/278.);
  #endif
  vec3 c=deep*(.37+.15*sin(13.*v)+.19*focus);
  c+=primary*(.22*gleam+.39*band+focus*.46+.16*spot(d,.23,.31));
  c+=primary*(.52*fresnel+.28*rim+.34*flash);
  c+=white*(.40*rim+.30*fresnel+.37*flash*rim);
  float key=dot(N,normalize(vec3(-.4,.64,.59)));
  c+=light*(.97*spot(key,.82,.075)*fresnel+.76*rim*gleam);
  c=mix(c,peach,spot(v,.84,.043)*min(.94,.11+rim+.48*fresnel));
  c+=light*.37*spot(v,.89,.018)*rim;
  #ifdef FACETS
    c+=white*.27*spot(d,.3+.2*sin(8.*v),.033)*gleam;
    c+=primary*.42*spot(v+.083*d,.56,.046);
  #endif
  c+=softbox(N)*(.52+.48*rim)+white*.24*flash*bell(d*3.);
  gl_FragColor=vec4(c,.9);
}`;
