// Shared soft-toon materials: one light ramp, a rim light, wind for leaves and cloth.
import * as T from 'three';

export const U = {
  time: { value: 0 },
  rim: { value: new T.Color('#ffd7a3') },
  rimAmt: { value: 0.35 },
  wind: { value: 1 },
  night: { value: 0 },
  power: { value: 1 }, // 0 in a brownout
  cam: { value: new T.Vector3(0, 1, 9) }, // where the audience is
};

const sm = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const ramp = (() => {
  const n = 128,
    a = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    let v = 0.2 + 0.12 * sm(0, 0.42, u);
    v += (0.92 - v) * sm(0.4, 0.62, u);
    v += (1 - v) * sm(0.62, 1, u);
    a[i] = Math.round(v * 255);
  }
  const t = new T.DataTexture(a, n, 1, T.RedFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

// opts: color, map, vc (vertex colors), rim, wind (strength), glsl hooks {key, uniforms, vpars, vmain, fpars, fcolor}
export function toon(o = {}) {
  const m = new T.MeshToonMaterial({
    color: o.color ?? '#ffffff',
    map: o.map ?? null,
    vertexColors: !!o.vc,
    gradientMap: ramp,
    side: o.side ?? T.FrontSide,
    transparent: !!o.transparent,
    opacity: o.opacity ?? 1,
    emissive: o.emissive ?? '#000000',
    emissiveIntensity: o.ei ?? 1,
  });
  const rim = o.rim ?? 1,
    wind = o.wind ?? 0,
    h = o.hook;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.uniforms.uRim = U.rim;
    s.uniforms.uRimAmt = U.rimAmt;
    s.uniforms.uWind = U.wind;
    if (h?.uniforms) Object.assign(s.uniforms, h.uniforms);
    let vp = 'uniform float uTime; uniform float uWind;\n',
      vm = '',
      fp = 'uniform vec3 uRim; uniform float uRimAmt; uniform float uTime;\n';
    if (h?.vpars) vp += h.vpars;
    if (h?.vmain) vm += h.vmain;
    if (h?.fpars) fp += h.fpars;
    if (wind) {
      vp += 'attribute float aSway;\n';
      vm += `{ float w = aSway * uWind * ${wind.toFixed(3)};
        vec3 wp = position;
        transformed.x += w*(sin(uTime*1.3 + wp.x*0.9 + wp.z*0.7)*0.6 + sin(uTime*2.7 + wp.y*1.7 + wp.x*2.1)*0.25);
        transformed.y += w*sin(uTime*1.9 + wp.x*1.4 + wp.z)*0.18;
        transformed.z += w*(cos(uTime*1.1 + wp.x*0.8)*0.35); }\n`;
    }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + vp)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vm);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + fp)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (h?.fcolor ?? ''))
      .replace(
        '#include <opaque_fragment>',
        (rim
          ? `{
          vec3 vd = normalize(vViewPosition);
          float f = pow(1.0 - clamp(dot(vd, normal), 0.0, 1.0), 2.4);
          float up = 0.35 + 0.65 * smoothstep(-0.35, 0.7, normal.y + normal.x*0.35);
          outgoingLight += uRim * f * up * uRimAmt * ${rim.toFixed(2)} * (0.35 + 0.65*diffuseColor.rgb);
        }\n`
          : '') +
          (h?.fend ?? '') +
          '#include <opaque_fragment>',
      );
  };
  m.customProgramCacheKey = () => `t${rim}|${wind}|${h?.key ?? ''}`;
  return m;
}

export const flat = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = sm;
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
