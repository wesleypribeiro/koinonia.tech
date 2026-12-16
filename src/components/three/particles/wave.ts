import { createRibbonSampler } from "@/lib/particles";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector2,
} from "three";
import { studioColors } from "../materials/palette";
import { waveVertex, waveFragment } from "./waveShader";

// Linhas regulares de uma superfície em movimento, com poeira difusa e pontos focais.
export function createWave(high: boolean) {
  const data: number[] = [],
    traits: number[] = [];
  const ribbon = createRibbonSampler((group, u, v, s, k, scatter) => {
    data.push(u, v, group);
    traits.push(s, k, scatter);
  });
  ribbon(0, high ? 33 : 17, high ? 504 : 340, 0);
  ribbon(1, high ? 9 : 6, high ? 480 : 290, 0);
  ribbon(2, high ? 7 : 4, high ? 650 : 340, 0);
  ribbon(0, high ? 14 : 7, 310, 1);
  ribbon(1, high ? 13 : 7, 260, 1);
  ribbon(2, high ? 7 : 4, 290, 1);
  ribbon(3, high ? 5 : 3, high ? 700 : 490, 0);
  ribbon(4, high ? 3 : 2, high ? 600 : 360, 0);
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(data), 3),
  );
  geometry.setAttribute(
    "traits",
    new BufferAttribute(new Float32Array(traits), 3),
  );
  const uniforms = {
    ...studioColors(),
    time: { value: 0 },
    size: { value: new Vector2() },
    mouse: { value: new Vector2() },
    density: { value: 1 },
    influence: { value: 0 },
    portrait: { value: false },
  };
  const material = new ShaderMaterial({
    uniforms,
    defines: high ? { NEAR_FIELD: 1 } : {},
    vertexShader: waveVertex,
    fragmentShader: waveFragment,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    depthTest: true,
  });
  const root = new Points(geometry, material);
  root.renderOrder = 1;
  root.frustumCulled = false;
  return {
    root,
    update(
      t: number,
      x: number,
      y: number,
      w: number,
      h: number,
      dpr: number,
      mobile: boolean,
      influence = 0,
    ) {
      uniforms.time.value = t;
      uniforms.influence.value = influence;
      uniforms.size.value.set(w, h);
      uniforms.mouse.value.set(x, y);
      uniforms.density.value = dpr * (high ? 1 : 1.21);
      uniforms.portrait.value = mobile;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
