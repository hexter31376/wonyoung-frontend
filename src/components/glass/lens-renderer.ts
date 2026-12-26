const VERTEX_SHADER = `#version 300 es
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 v_uv;
void main() {
  vec2 p = POS[gl_VertexID];
  v_uv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 outColor;

uniform sampler2D u_sharp;
uniform sampler2D u_soft;
uniform vec2 u_origin;
uniform vec2 u_backdrop;
uniform vec2 u_res;
uniform vec2 u_center;
uniform vec2 u_halfSize;
uniform vec3 u_rim;
uniform vec2 u_light;
uniform float u_scale;
uniform float u_radius;
uniform float u_band;
uniform vec3 u_tint;
uniform float u_tintAmount;
uniform float u_blur;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec2 gradRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  vec2 side = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  if (q.x > 0.0 && q.y > 0.0) return normalize(q) * side;
  return q.x > q.y ? vec2(side.x, 0.0) : vec2(0.0, side.y);
}

vec3 sampleBackdrop(vec2 uv, float softness) {
  vec2 at = clamp(uv, 0.001, 0.999);
  return mix(texture(u_sharp, at).rgb, texture(u_soft, at).rgb, softness);
}

void main() {
  vec2 p = v_uv * u_res - u_center;
  float r = u_radius;
  float d = sdRoundedBox(p, u_halfSize, r);

  vec2 shadowShift = vec2(0.0, -6.0) * u_scale;
  float dShadow = sdRoundedBox(p - shadowShift, u_halfSize * vec2(0.97, 0.95), r * 0.95);
  float shadow = (1.0 - smoothstep(-5.0 * u_scale, 18.0 * u_scale, dShadow)) * 0.22;

  float aa = 1.15 * u_scale;
  float inside = 1.0 - smoothstep(-aa, aa, d);
  if (inside <= 0.001) {
    outColor = vec4(0.0, 0.0, 0.0, shadow);
    return;
  }

  vec2 grad = gradRoundedBox(p, u_halfSize, r);
  float edgeT = clamp(1.0 + d / u_band, 0.0, 1.0);

  vec2 rimRefract = -grad * pow(edgeT, 2.05) * (34.0 * u_scale) / u_backdrop;
  vec2 coreMag = -p * 0.06 / u_backdrop;
  vec2 disp = rimRefract + coreMag;

  vec2 uv = (v_uv * u_res + u_origin) / u_backdrop;
  float softness = u_blur * (1.0 - edgeT);
  vec3 glass;
  glass.r = sampleBackdrop(uv + disp * 1.12, softness).r;
  glass.g = sampleBackdrop(uv + disp * 1.00, softness).g;
  glass.b = sampleBackdrop(uv + disp * 0.88, softness).b;

  glass = mix(glass, u_tint, u_tintAmount * (1.0 - edgeT * 0.5));

  vec2 normP = p / max(u_halfSize, vec2(1.0));
  float sheen = smoothstep(0.82, -0.55, normP.x * 0.45 - normP.y * 0.95) * (1.0 - edgeT * 0.42);
  glass = mix(glass, vec3(1.0), sheen * 0.1);

  float rimBand = pow(edgeT, 3.3);
  vec2 lightDir = normalize(u_light);
  float key = pow(max(0.0, dot(grad, lightDir)), 1.5) * rimBand;
  float bounce = pow(max(0.0, dot(grad, -lightDir)), 1.9) * rimBand;
  glass = mix(glass, vec3(1.0), clamp(key * 0.95, 0.0, 1.0));
  glass = mix(glass, u_rim, clamp(bounce * 0.8, 0.0, 1.0));

  float contour = smoothstep(0.88, 0.99, edgeT);
  float lightBias = clamp(dot(grad, lightDir) * 0.5 + 0.5, 0.0, 1.0);
  glass = mix(glass, mix(u_rim, vec3(1.0), lightBias), contour * 0.56);

  outColor = vec4(clamp(glass, 0.0, 1.0) * inside, inside + shadow * (1.0 - inside));
}`;

type Rgb = [number, number, number];

/** 좌표와 길이는 캔버스 왼쪽 위를 기준으로 한 CSS 픽셀이다. */
export type LensPanel = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  tintAmount: number;
  blur: number;
};

export type LensOrigin = { x: number; y: number };

/** origin은 배경의 왼쪽 아래에서 캔버스의 왼쪽 아래까지의 거리다. */
export type LensScene = {
  width: number;
  height: number;
  pixelRatio: number;
  backdropWidth: number;
  backdropHeight: number;
  origin: LensOrigin;
  panels: LensPanel[];
  rim: Rgb;
  tint: Rgb;
};

export type LensRenderer = {
  setBackdrop: (sharp: HTMLCanvasElement, soft: HTMLCanvasElement) => void;
  paint: (scene: LensScene) => void;
  moveOver: (origin: LensOrigin) => void;
  lightFrom: (x: number, y: number) => void;
  dispose: () => void;
};

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

const SHADOW_MARGIN = 14;
const BAND = 14;
const DRAW_AHEAD = 400;
const RESTING_LIGHT = [-0.62, 0.78];

/**
 * Dinggao 01-liquid-dock의 렌즈 셰이더를 이식한 렌더러다.
 * 캔버스 하나에 렌즈를 여러 개 그리고, 빛의 방향이 바뀌는 동안에만 프레임을 요청한다.
 * 배경이 고정된 채 캔버스가 스크롤되면 비치는 위치만 바꿔 다시 그린다.
 *
 * @returns WebGL2를 쓸 수 없으면 null
 */
export function createLensRenderer(
  canvas: HTMLCanvasElement,
): LensRenderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    resolution: uniform("u_res"),
    center: uniform("u_center"),
    origin: uniform("u_origin"),
    backdrop: uniform("u_backdrop"),
    sharp: uniform("u_sharp"),
    soft: uniform("u_soft"),
    halfSize: uniform("u_halfSize"),
    rim: uniform("u_rim"),
    light: uniform("u_light"),
    scale: uniform("u_scale"),
    radius: uniform("u_radius"),
    band: uniform("u_band"),
    tint: uniform("u_tint"),
    tintAmount: uniform("u_tintAmount"),
    blur: uniform("u_blur"),
  };
  const vertexArray = gl.createVertexArray();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const textures = [gl.TEXTURE0, gl.TEXTURE1].map((unit) => {
    const texture = gl.createTexture();
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return texture;
  });

  let scene: LensScene | null = null;
  let [lightX, lightY] = RESTING_LIGHT;
  let [targetX, targetY] = RESTING_LIGHT;
  let frame = 0;
  let previousTime = 0;

  function draw() {
    if (!gl || !scene) return;
    const { panels, pixelRatio, origin, rim, tint } = scene;
    const visibleTop = scene.height + origin.y - scene.backdropHeight;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program);
    gl.bindVertexArray(vertexArray);
    gl.uniform1i(uniforms.sharp, 0);
    gl.uniform1i(uniforms.soft, 1);
    gl.uniform2f(
      uniforms.origin,
      origin.x * pixelRatio,
      origin.y * pixelRatio,
    );
    gl.uniform2f(
      uniforms.backdrop,
      scene.backdropWidth * pixelRatio,
      scene.backdropHeight * pixelRatio,
    );
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform3f(uniforms.rim, ...rim);
    gl.uniform3f(uniforms.tint, ...tint);
    gl.uniform2f(uniforms.light, lightX, lightY);
    gl.uniform1f(uniforms.scale, 0.48 * pixelRatio);

    for (const panel of panels) {
      if (
        panel.y + panel.height < visibleTop - DRAW_AHEAD ||
        panel.y > visibleTop + scene.backdropHeight + DRAW_AHEAD
      ) {
        continue;
      }
      const halfWidth = (panel.width / 2) * pixelRatio;
      const halfHeight = (panel.height / 2) * pixelRatio;
      const centerX = panel.x * pixelRatio + halfWidth;
      const centerY = canvas.height - panel.y * pixelRatio - halfHeight;
      const shortest = Math.min(halfWidth, halfHeight);
      const margin = SHADOW_MARGIN * pixelRatio;
      gl.scissor(
        Math.floor(centerX - halfWidth - margin),
        Math.floor(centerY - halfHeight - margin),
        Math.ceil((halfWidth + margin) * 2),
        Math.ceil((halfHeight + margin) * 2),
      );
      gl.uniform2f(uniforms.center, centerX, centerY);
      gl.uniform2f(uniforms.halfSize, halfWidth, halfHeight);
      gl.uniform1f(
        uniforms.radius,
        Math.min(panel.radius * pixelRatio, shortest),
      );
      gl.uniform1f(uniforms.band, Math.min(BAND * pixelRatio, shortest));
      gl.uniform1f(uniforms.tintAmount, panel.tintAmount);
      gl.uniform1f(uniforms.blur, panel.blur);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  function step(time: number) {
    const dt = Math.min(0.05, Math.max(0.001, (time - previousTime) / 1000));
    const amount = 1 - Math.exp(-12 * dt);
    previousTime = time;
    lightX += (targetX - lightX) * amount;
    lightY += (targetY - lightY) * amount;
    if (Math.hypot(targetX - lightX, targetY - lightY) < 0.005) {
      lightX = targetX;
      lightY = targetY;
      frame = 0;
    } else {
      frame = requestAnimationFrame(step);
    }
    draw();
  }

  return {
    setBackdrop(sharp, soft) {
      [sharp, soft].forEach((source, index) => {
        gl.activeTexture(index === 0 ? gl.TEXTURE0 : gl.TEXTURE1);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      });
    },
    paint(nextScene) {
      scene = nextScene;
      canvas.width = Math.max(1, Math.round(scene.width * scene.pixelRatio));
      canvas.height = Math.max(1, Math.round(scene.height * scene.pixelRatio));
      draw();
    },
    moveOver(origin) {
      if (!scene) return;
      if (scene.origin.x === origin.x && scene.origin.y === origin.y) return;
      scene = { ...scene, origin };
      draw();
    },
    lightFrom(x, y) {
      const length = Math.hypot(x, y);
      if (length < 0.01) return;
      targetX = x / length;
      targetY = y / length;
      if (!frame) {
        previousTime = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteVertexArray(vertexArray);
      gl.deleteProgram(program);
    },
  };
}
