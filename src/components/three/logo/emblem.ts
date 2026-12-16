import {
  AdditiveBlending,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
} from "three";
import { conduit, crystal, vertex } from "../materials/studio";
import { colors, studioColors } from "../materials/palette";
import { createLighting } from "./lighting";
import { makeMark } from "./geometry";

// Luz de contorno e reflexos difusos em torno dos quatro pontos de cristal.
const bloom = /* glsl */ `
${colors}
varying vec3 p;
uniform float phase;
vec3 spill(vec2 q){
  vec2 v=q/37.;
  float r=length(v);
  float glow=exp(-abs(1.-r)*2.7);
  vec2 key=v-vec2(-.69,.62);
  return primary*.09*glow+peach*.35*exp(-3.9*length(key))
    +white*.23*exp(-4.1*length(v-vec2(.62,-.61)));
}
void main(){
  vec3 c=spill(p.xy-vec2(-54.,142.5))+spill(p.xy-vec2(126.,142.5))+
    spill(p.xy-vec2(-54.,-142.5))+spill(p.xy-vec2(146.,-117.5));
  gl_FragColor=vec4(c,1.);
}`;

// Simula a reflexão das duas esferas inferiores no piso acetinado.
const floor = /* glsl */ `
${colors}
varying vec3 p;
uniform vec2 lift;
uniform vec3 arrival, beam;
uniform float strip;
float sq(float x){return x*x;}
vec3 pool(vec2 q,float height){
  float d=abs(q.y);
  float k=q.x;
  float w=.20+.17*d;
  float edge=abs(length(vec2(k,(q.y+.16+height)*1.13))-.196);
  float reflection=exp(-edge/(.018+d*.135)-d*3.6);
  float streak=exp(-sq(k/w)-d*2.98);
  float finish=.88+.045*cos(89.*q.y+cos(15.*q.x));
  vec3 c=primary*(.58*reflection+.66*streak)*finish;
  c+=white*(.42*exp(-sq(k/.127)-d*64.)+.23*reflection);
  c+=peach*.48*exp(-sq((k+.134)/(.024+.044*d))-d*4.);
  c+=primary*.36*exp(-sq((k-.132)/(.03+.044*d))-d*3.);
  c+=primary*.44*exp(-sq(k/.48)-d*40.)*finish;
  return c;
}
void main(){
  vec2 q=(p.xy-lift)/180.;
  float light=arrival.z*(.14-.09*sign(arrival.y));
  float intensity=1.-.009*lift.y+.045*beam.z;
  float left=.15*exp(-sq((strip+14.)/48.))+light*step(arrival.x,0.);
  float right=.15*exp(-sq((strip-179.)/48.))+light*step(0.,arrival.x);
  vec3 c=(intensity+left)*pool(q+vec2(.30,0.),0.)
        +.76*(intensity+right)*pool(q-vec2(.81,.035),.11);
  c+=deep*.19*exp(-sq(q.x)-abs(q.y)*4.);
  c*=smoothstep(-.11,.02,-q.y)*(1.-smoothstep(.62,.94,abs(q.y)));
  gl_FragColor=vec4(c,1.);
}`;

export function createEmblem(high: boolean) {
  const root = new Group(),
    emblem = new Group();
  const lighting = createLighting();
  const uniforms = {
    phase: { value: 0 },
    lift: { value: new Vector2() },
    ...lighting.uniforms,
    ...studioColors(),
  };
  const { links, arcs, spheres } = makeMark(high);
  function glass(fragmentShader: string, arc = false) {
    return new ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader,
      transparent: true,
      defines: { ...(high ? { FACETS: 1 } : {}), ...(arc ? { ARCS: 1 } : {}) },
    });
  }
  const stem = new Mesh(links, glass(conduit));
  const sides = new Mesh(arcs, glass(conduit, true));
  const nodes = new Mesh(spheres, glass(crystal));
  stem.renderOrder = sides.renderOrder = 2;
  nodes.renderOrder = 3;
  function light(w: number, h: number, fragmentShader: string) {
    return new Mesh(
      new PlaneGeometry(w, h),
      new ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: AdditiveBlending,
      }),
    );
  }
  const halo = light(550, 550, bloom);
  halo.renderOrder = 4;
  const reflection = light(720, 360, floor);
  reflection.position.y = -185;
  emblem.add(stem, sides, nodes, halo);
  root.add(emblem, reflection);
  function update(time: number, x: number, y: number) {
    uniforms.phase.value = time;
    lighting.update(time, x, y, high);
    // Converter pixels CSS para coordenadas do modelo sem amplificar em telas grandes.
    const scale = Math.max(0.7, root.scale.x);
    const lift = Math.sin(time * 0.78) * 6.5;
    emblem.position.set((x * 8) / scale, (lift - y * 2) / scale, 0);
    uniforms.lift.value.set(emblem.position.x * 0.86, emblem.position.y * 0.38);
    reflection.position.y = -185 - emblem.position.y * 0.26;
    emblem.rotation.set(
      0.018 * Math.sin(time * 0.42) - y * 0.05,
      0.022 * Math.sin(time * 0.5) + x * 0.064,
      0.009 * Math.sin(time * 0.39),
    );
  }
  update(0, 0, 0);
  return {
    root,
    update,
    dispose() {
      [stem, sides, nodes, halo, reflection].forEach((mesh) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
    },
  };
}
