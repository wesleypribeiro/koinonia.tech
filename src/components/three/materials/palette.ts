import { Color } from "three";
import { brand } from "../../../lib/brand";

// Os shaders escrevem na saída sRGB. Não aplicar uma segunda conversão de gama.
export function studioColors() {
  const token = (hex: string) => ({
    value: new Color(hex).convertLinearToSRGB(),
  });
  return {
    primary: token(brand.primary),
    deep: token(brand.deep),
    graphite: token(brand.graphite),
    light: token(brand.light),
    peach: token(brand.peach),
    white: token(brand.white),
  };
}

export const colors =
  "uniform vec3 primary, deep, graphite, light, peach, white;";
