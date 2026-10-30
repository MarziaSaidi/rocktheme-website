import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  Group,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
} from "three";
import type { HeroLandscapeConfig } from "../sceneTypes";
let sharedSurface: Texture | null = null;
let surfaceUsers = 0;
/**
 * A separate low-energy halo; the textured sphere supplies the visible surface.
 */
function moonTexture(halo: Color): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const c = size / 2;
  const rgb = (color: Color, alpha: number) =>
    `rgba(${Math.round(color.r * 255)},${Math.round(color.g * 255)},${Math.round(color.b * 255)},${alpha})`;
  const glow = context.createRadialGradient(c, c, 0, c, c, c);
  glow.addColorStop(0, rgb(halo, 0.55));
  glow.addColorStop(0.085, rgb(halo, 0.68));
  glow.addColorStop(0.12, rgb(halo, 0.38));
  glow.addColorStop(0.2, rgb(halo, 0.22));
  glow.addColorStop(0.5, rgb(halo, 0.035));
  glow.addColorStop(1, rgb(halo, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createLunarMoon(config: HeroLandscapeConfig["moon"]) {
  // Preserve the journey transform while giving the lunar surface enough
  // screen space to show its craters. Glow remains separate from the surface.
  const moonDisc = new Group();
  const moonMap = moonTexture(new Color(config.haloColor));
  const haloMaterial = new SpriteMaterial({
    map: moonMap,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const halo = new Sprite(haloMaterial);
  halo.scale.setScalar(1.8);
  moonDisc.add(halo);
  const surfaceMap = (sharedSurface ??= new TextureLoader().load("/assets/moon/moon-8k.jpg"));
  surfaceUsers++;
  surfaceMap.colorSpace = SRGBColorSpace;
  const moonMaterial = new ShaderMaterial({
    uniforms: {
      surface: { value: surfaceMap },
      opacity: { value: 1 },
      brightness: { value: config.intensity },
    },
    vertexShader: `
      varying vec2 lunarUv;
      varying vec3 lunarNormal;
      void main() {
        lunarUv = vec2(fract(uv.x + 0.25), uv.y);
        // A distant celestial body keeps a circular screen silhouette even
        // near the edge of the wide perspective lens. Project its centre,
        // then its camera-facing sphere at that centre's constant depth.
        lunarNormal = normal;
        vec4 centre = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float worldScale = length(modelViewMatrix[0].xyz);
        gl_Position = projectionMatrix * centre;
        gl_Position.xy += position.xy * worldScale * vec2(
          projectionMatrix[0][0], projectionMatrix[1][1]
        );
      }
    `,
    fragmentShader: `
      uniform sampler2D surface;
      uniform float opacity, brightness;
      varying vec2 lunarUv;
      varying vec3 lunarNormal;
      float glint(vec2 p, vec2 centre, float strength) {
        vec2 d = p - centre;
        float core = exp(-dot(d, d) * 8500.0);
        float crossRay = exp(-abs(d.x) * 300.0 - abs(d.y) * 42.0)
                       + exp(-abs(d.y) * 300.0 - abs(d.x) * 42.0);
        float aura = exp(-dot(d, d) * 650.0) * 0.18;
        return (core + crossRay * 0.32 + aura) * strength;
      }
      void main() {
        vec3 n = normalize(lunarNormal);
        float terrain = texture2D(surface, lunarUv).r;
        // Broad maria and crater rays retain contrast below the white point.
        float albedo = clamp((terrain - 0.12) * 1.45, 0.0, 1.0);
        vec3 lavender = mix(vec3(0.30, 0.20, 0.46), vec3(0.96, 0.83, 1.0), albedo);
        float light = 0.87 + 0.13 * max(dot(n, normalize(vec3(-0.3, 0.4, 1.0))), 0.0);
        // A thin pearl rim and bright crater rays give a luminous finish
        // without lifting the dark maria or bleaching the whole texture.
        float rim = pow(1.0 - max(n.z, 0.0), 9.0);
        float rays = smoothstep(0.42, 0.78, albedo) * 0.22;
        vec2 p = n.xy;
        float sparkle = glint(p, vec2(-0.48, -0.12), 0.75)
                      + glint(p, vec2(-0.22, 0.22), 0.50)
                      + glint(p, vec2(0.10, -0.28), 0.85)
                      + glint(p, vec2(0.38, -0.08), 0.70)
                      + glint(p, vec2(-0.32, -0.56), 0.42)
                      + glint(p, vec2(0.20, 0.40), 0.38)
                      + glint(p, vec2(0.32, -0.64), 0.65);
        vec3 radiance = lavender * light + vec3(0.80, 0.65, 1.0) * (rim * 0.42 + rays) + vec3(1.0, 0.89, 1.0) * sparkle;
        gl_FragColor = vec4(min(radiance * brightness, vec3(1.0)), opacity);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const lunarSphere = new Mesh(new SphereGeometry(0.076, 128, 96), moonMaterial);
  moonDisc.add(lunarSphere);
  moonDisc.scale.setScalar(config.size);

  return {
    group: moonDisc,
    setHaloStrength(value: number) {
      haloMaterial.color.setScalar(value);
    },
    setPresence(value: number) {
      moonMaterial.uniforms.opacity!.value = value;
      haloMaterial.opacity = value;
      moonDisc.visible = value > 0.002;
    },
    destroy() {
      moonDisc.removeFromParent();
      lunarSphere.geometry.dispose();
      moonMaterial.dispose();
      haloMaterial.dispose();
      moonMap?.dispose();
      if (--surfaceUsers === 0) {
        surfaceMap.dispose();
        sharedSurface = null;
      }
    },
  };
}
