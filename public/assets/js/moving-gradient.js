/**
 * Moving Gradient Background (Exact Figma 3D Cube-Sphere Shader ported to Lightweight WebGL)
 * - Exact Figma geometry & noise math (twistedSurfacePoint, animatedOrientation, fbm, Oklab)
 * - WebGL1 with Uint16Array + low-power context (~15-30MB RAM instead of 400-500MB WebGPU)
 * - Colors: #00000d + Crimson Red (#6b0002, #a80006)
 */
(function () {
  const canvas = document.getElementById('movingGradientCanvas');
  if (!canvas) return;

  const PARAMS = {
    detail: 1.78,
    intensity: 4.29,
    twist: 0.04,
    warp: 0.26,
    zoom: 72,
    rotationSpeed: 12,
    morphSpeed: 3.74,
    gradientBalance: 0,
    gradientMethod: 0,
    timeScale: 0.00085, // Balanced speed (faster than 0.00045, slightly gentler than 0.001)
  };

  const SHARED_GLSL = `
    precision mediump float;

    uniform float u_detail;
    uniform float u_time;
    uniform float u_aspect;
    uniform float u_zoom;
    uniform float u_morphSpeed;
    uniform float u_rotationSpeed;
    uniform float u_gradientBalance;
    uniform float u_warp;
    uniform float u_intensity;
    uniform float u_twist;
    uniform float u_gradientMethod;

    vec3 hash33(vec3 p) {
      vec3 q = vec3(
        dot(p, vec3(127.1, 311.7, 74.7)),
        dot(p, vec3(269.5, 183.3, 246.1)),
        dot(p, vec3(113.5, 271.9, 124.6))
      );
      return fract(sin(q) * 43758.5453) * 2.0 - 1.0;
    }

    vec3 smootherCurve(vec3 t) {
      return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    }

    float gradDot(vec3 cell, vec3 offset, vec3 local) {
      return dot(hash33(cell + offset), local - offset);
    }

    float perlin3(vec3 p) {
      vec3 cell = floor(p);
      vec3 local = fract(p);
      vec3 w = smootherCurve(local);

      float n000 = gradDot(cell, vec3(0.0, 0.0, 0.0), local);
      float n100 = gradDot(cell, vec3(1.0, 0.0, 0.0), local);
      float n010 = gradDot(cell, vec3(0.0, 1.0, 0.0), local);
      float n110 = gradDot(cell, vec3(1.0, 1.0, 0.0), local);
      float n001 = gradDot(cell, vec3(0.0, 0.0, 1.0), local);
      float n101 = gradDot(cell, vec3(1.0, 0.0, 1.0), local);
      float n011 = gradDot(cell, vec3(0.0, 1.0, 1.0), local);
      float n111 = gradDot(cell, vec3(1.0, 1.0, 1.0), local);

      float nx00 = mix(n000, n100, w.x);
      float nx10 = mix(n010, n110, w.x);
      float nx01 = mix(n001, n101, w.x);
      float nx11 = mix(n011, n111, w.x);
      float nxy0 = mix(nx00, nx10, w.y);
      float nxy1 = mix(nx01, nx11, w.y);

      return mix(nxy0, nxy1, w.z) * 1.1547;
    }

    vec3 rotateOctave(vec3 p) {
      return vec3(
         0.00 * p.x + 0.80 * p.y + 0.60 * p.z,
        -0.80 * p.x + 0.36 * p.y - 0.48 * p.z,
        -0.60 * p.x - 0.48 * p.y + 0.64 * p.z
      );
    }

    float fbm(vec3 p) {
      vec3 q = p;
      float total = 0.0;
      float amplitude = 1.0;
      float weight = 0.0;
      for (int i = 0; i < 3; i++) {
        total += perlin3(q) * amplitude;
        weight += amplitude;
        q = rotateOctave(q) * 2.02 + vec3(3.7, 1.9, 6.3);
        amplitude *= 0.48;
      }
      return total / max(weight, 0.0001);
    }

    vec3 warpVector(vec3 p) {
      return vec3(
        perlin3(p),
        perlin3(p + vec3(5.2, 1.3, 2.8)),
        perlin3(p + vec3(1.7, 9.2, 4.4))
      );
    }

    float wrapPhase(float phase) {
      float tau = 6.28318530718;
      return phase - floor(phase / tau) * tau;
    }

    vec3 curvedDomainMotion(float morphTime, vec3 rates, vec3 phases) {
      return vec3(
        sin(wrapPhase(morphTime * rates.x + phases.x)),
        sin(wrapPhase(morphTime * rates.y + phases.y)),
        cos(wrapPhase(morphTime * rates.z + phases.z))
      );
    }

    vec3 primaryDomainMotion(float morphTime) {
      vec3 primaryDirection = normalize(vec3(0.73, -0.41, 0.55));
      vec3 secondaryDirection = normalize(vec3(-0.28, 0.91, 0.31));
      vec3 primaryDrift = primaryDirection * morphTime * 0.105;
      vec3 secondaryDrift = secondaryDirection * morphTime * 0.023;
      vec3 curve = curvedDomainMotion(
        morphTime,
        vec3(0.071, 0.043, 0.029),
        vec3(0.0, 1.73, 4.11)
      ) * 0.16;
      return primaryDrift + secondaryDrift + curve;
    }

    vec3 warpDomainMotion(float morphTime) {
      vec3 primaryDirection = normalize(vec3(-0.46, 0.38, 0.80));
      vec3 secondaryDirection = normalize(vec3(0.84, 0.51, -0.18));
      vec3 primaryDrift = primaryDirection * morphTime * 0.137;
      vec3 secondaryDrift = secondaryDirection * morphTime * 0.031;
      vec3 curve = curvedDomainMotion(
        morphTime,
        vec3(0.089, 0.053, 0.034),
        vec3(2.21, 5.07, 0.83)
      ) * 0.12;
      return primaryDrift + secondaryDrift + curve;
    }

    vec3 gradientDomainMotion(float morphTime) {
      vec3 primaryDirection = normalize(vec3(0.32, 0.76, -0.57));
      vec3 secondaryDirection = normalize(vec3(-0.88, 0.17, -0.44));
      vec3 primaryDrift = primaryDirection * morphTime * 0.079;
      vec3 secondaryDrift = secondaryDirection * morphTime * 0.019;
      vec3 curve = curvedDomainMotion(
        morphTime,
        vec3(0.061, 0.037, 0.023),
        vec3(4.37, 0.91, 2.68)
      ) * 0.19;
      return primaryDrift + secondaryDrift + curve;
    }

    float heightField(vec3 direction, float detail) {
      float detailLevel = clamp(detail / 5.0, 0.0, 1.0);
      float frequency = mix(1.05, 3.4, detailLevel);
      float morphTime = u_time * max(u_morphSpeed, 0.0);
      vec3 primaryMotion = primaryDomainMotion(morphTime);
      vec3 warpMotion = warpDomainMotion(morphTime);
      vec3 p = direction * frequency + vec3(1.7, 3.1, 5.3) + primaryMotion;
      vec3 warp = warpVector(p * 0.55 + warpMotion * 0.42 + vec3(0.7, -1.1, 0.4)) * u_warp;
      return fbm(p + warp);
    }

    float displacementAmount(float detail) {
      float amount = clamp(detail, 0.0, 1.0);
      float easedAmount = amount * amount * (3.0 - 2.0 * amount);
      return easedAmount * 0.30 * clamp(u_intensity, 0.0, 5.0);
    }

    vec3 surfacePoint(vec3 direction, float detail) {
      float height = heightField(direction, detail);
      float displacedRadius = 1.0 + height * displacementAmount(detail);
      float safeRadius = max(displacedRadius, 0.72);
      return direction * safeRadius;
    }

    vec3 rotateAroundAxis(vec3 p, vec3 axis, float angle) {
      float c = cos(angle);
      float s = sin(angle);
      return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
    }

    vec3 twistAxis() {
      return normalize(vec3(-0.68, 0.54, 0.49));
    }

    float torsionAngle(vec3 direction) {
      vec3 axis = twistAxis();
      float axial = clamp(dot(direction, axis), -1.0, 1.0);
      float smoothAxial = axial * (1.5 - 0.5 * axial * axial);
      return smoothAxial * clamp(u_twist, 0.0, 7.0);
    }

    vec3 twistedSurfacePoint(vec3 direction, float detail) {
      vec3 axis = twistAxis();
      vec3 point = surfacePoint(direction, detail);
      return rotateAroundAxis(point, axis, torsionAngle(direction));
    }

    vec3 rotateX(vec3 p, float angle) {
      float c = cos(angle);
      float s = sin(angle);
      return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
    }

    vec3 animatedOrientation(vec3 p, float rotationTime) {
      vec3 axisA = normalize(vec3(0.36, 0.81, 0.46));
      vec3 axisB = normalize(vec3(-0.71, 0.29, 0.64));
      vec3 axisC = normalize(vec3(0.58, -0.69, 0.43));

      float angleA = wrapPhase(rotationTime * 0.287);
      float angleB = wrapPhase(rotationTime * 0.2236068);
      float angleC = wrapPhase(rotationTime * 0.1732051);

      vec3 oriented = rotateAroundAxis(p, axisA, angleA);
      oriented = rotateAroundAxis(oriented, axisB, angleB);
      oriented = rotateAroundAxis(oriented, axisC, angleC);
      return rotateX(oriented, -0.24);
    }

    float coverSphereScale(float aspect) {
      float safeRadius = 0.72;
      float cameraDistance = 3.0;
      float targetZoom = 4.0;
      float baseFocalLength = 1.73;
      float diagonal = sqrt(1.0 + aspect * aspect);
      float targetFocalLength = baseFocalLength * targetZoom;
      float requiredRadius = cameraDistance * diagonal /
        sqrt(targetFocalLength * targetFocalLength + diagonal * diagonal);
      return max(0.82, requiredRadius / safeRadius);
    }

    float spreadCoordinate(float raw) {
      return clamp((raw - 0.5) * 3.0 + 0.5, 0.0, 1.0);
    }

    float balanceRemap(float coordinate) {
      float balance = clamp(u_gradientBalance, -1.0, 1.0);
      float balanceExponent = pow(4.0, balance);
      return pow(clamp(coordinate, 0.0, 1.0), 1.0 / balanceExponent);
    }

    vec3 srgbToLinear(vec3 c) {
      vec3 v = max(c, vec3(0.0));
      vec3 cutoff = step(vec3(0.04045), v);
      vec3 low = v / 12.92;
      vec3 high = pow((v + 0.055) / 1.055, vec3(2.4));
      return mix(low, high, cutoff);
    }

    vec3 linearToSrgb(vec3 c) {
      vec3 v = max(c, vec3(0.0));
      vec3 cutoff = step(vec3(0.0031308), v);
      vec3 low = v * 12.92;
      vec3 high = 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055;
      return mix(low, high, cutoff);
    }

    vec3 linearToOklab(vec3 c) {
      float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
      float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
      float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;

      float lc = pow(max(l, 0.0), 1.0 / 3.0);
      float mc = pow(max(m, 0.0), 1.0 / 3.0);
      float sc = pow(max(s, 0.0), 1.0 / 3.0);

      return vec3(
        0.2104542553 * lc + 0.7936177850 * mc - 0.0040720468 * sc,
        1.9779984951 * lc - 2.4285922050 * mc + 0.4505937099 * sc,
        0.0259040371 * lc + 0.7827717662 * mc - 0.8086757660 * sc
      );
    }

    vec3 oklabToLinear(vec3 c) {
      float lc = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
      float mc = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
      float sc = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;

      float l = lc * lc * lc;
      float m = mc * mc * mc;
      float s = sc * sc * sc;

      return vec3(
         4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
      );
    }

    // 4-stop gradient: #00000d (0.0 -> 0.52), #6b0002 (0.78), #a80006 (1.0)
    vec4 gradientAt(float t) {
      vec3 c0 = vec3(0.0, 0.0, 13.0 / 255.0);
      vec3 c1 = vec3(0.0, 0.0, 13.0 / 255.0);
      vec3 c2 = vec3(107.0 / 255.0, 0.0, 2.0 / 255.0);
      vec3 c3 = vec3(168.0 / 255.0, 0.0, 6.0 / 255.0);

      vec3 a = c0;
      vec3 b = c1;
      float start = 0.0;
      float end = 0.52;

      if (t >= 0.78) {
        a = c2; b = c3; start = 0.78; end = 1.0;
      } else if (t >= 0.52) {
        a = c1; b = c2; start = 0.52; end = 0.78;
      }

      float amount = clamp((t - start) / max(end - start, 0.0001), 0.0, 1.0);
      amount = amount * amount * (3.0 - 2.0 * amount);

      vec3 labA = linearToOklab(srgbToLinear(a));
      vec3 labB = linearToOklab(srgbToLinear(b));
      vec3 blended = linearToSrgb(oklabToLinear(mix(labA, labB, amount)));
      return vec4(blended, 1.0);
    }
  `;

  const VS_BACKDROP = `
    attribute vec2 a_pos;
    varying vec2 v_screenUv;
    void main() {
      gl_Position = vec4(a_pos, 0.5, 1.0);
      v_screenUv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    }
  `;

  const FS_BACKDROP = SHARED_GLSL + `
    varying vec2 v_screenUv;
    void main() {
      float aspect = max(u_aspect, 0.001);
      vec2 axis = normalize(vec2(0.62 * aspect, 0.78));
      vec2 centered = vec2((v_screenUv.x - 0.5) * aspect, v_screenUv.y - 0.5);
      float extent = abs(axis.x) * aspect * 0.5 + abs(axis.y) * 0.5;
      float raw = dot(centered, axis) / max(extent * 2.0, 0.0001) + 0.5;
      gl_FragColor = gradientAt(balanceRemap(raw));
    }
  `;

  const VS_MAIN = SHARED_GLSL + `
    attribute vec3 a_pos;
    varying vec3 v_baseDirection;
    void main() {
      float detail = clamp(u_detail, 0.0, 5.0);
      float rotationTime = u_time * max(u_rotationSpeed, 0.0);
      float aspect = max(u_aspect, 0.001);
      float zoom = clamp(u_zoom, 0.5, 10.0);

      vec3 baseDirection = normalize(a_pos);
      vec3 objectPosition = twistedSurfacePoint(baseDirection, detail);
      vec3 rotatedPosition = animatedOrientation(objectPosition, rotationTime);

      float sphereScale = coverSphereScale(aspect);
      vec3 worldPosition = rotatedPosition * sphereScale;
      float cameraDistance = 3.0;
      vec3 viewPosition = worldPosition + vec3(0.0, 0.0, -cameraDistance);

      float focalLength = 1.73 * zoom;
      float nearPlane = 0.1;
      float farPlane = 10.0;
      float depthA = farPlane / (nearPlane - farPlane);
      float depthB = nearPlane * farPlane / (nearPlane - farPlane);

      gl_Position = vec4(
        viewPosition.x * focalLength / aspect,
        viewPosition.y * focalLength,
        depthA * viewPosition.z + depthB,
        -viewPosition.z
      );
      v_baseDirection = baseDirection;
    }
  `;

  const FS_MAIN = SHARED_GLSL + `
    varying vec3 v_baseDirection;
    void main() {
      float detail = clamp(u_detail, 0.0, 5.0);
      vec3 direction = normalize(v_baseDirection);
      float field = heightField(direction, detail);
      float gradientCoordinate = spreadCoordinate(field * 0.5 + 0.5);
      float t = balanceRemap(gradientCoordinate);
      gl_FragColor = gradientAt(t);
    }
  `;

  function startCanvas2DFallback() {
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const resize = () => {
      canvas.width = Math.max(1, Math.min(640, Math.floor(canvas.clientWidth * 0.3)));
      canvas.height = Math.max(1, Math.min(1280, Math.floor(canvas.clientHeight * 0.3)));
    };
    resize();
    window.addEventListener('resize', resize);

    let last = 0;
    const start = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return;
      last = now;

      const t = (now - start) * 0.0005;
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#00000d';
      ctx.fillRect(0, 0, w, h);

      const blobs = [
        { x: w * (0.72 + Math.sin(t * 0.7) * 0.12), y: h * (0.28 + Math.cos(t * 0.5) * 0.12), r: Math.max(w, h) * 0.45, c1: 'rgba(168, 0, 6, 0.55)', c2: 'rgba(0, 0, 13, 0)' },
        { x: w * (0.35 + Math.cos(t * 0.6) * 0.12), y: h * (0.68 + Math.sin(t * 0.4) * 0.12), r: Math.max(w, h) * 0.5, c1: 'rgba(107, 0, 2, 0.65)', c2: 'rgba(0, 0, 13, 0)' },
      ];
      for (const b of blobs) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.c1);
        g.addColorStop(1, b.c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(frame);
  }

  function initWebGL() {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: true,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) {
      startCanvas2DFallback();
      return;
    }

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function link(vsSrc, fsSrc) {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      return p;
    }

    const backdropProg = link(VS_BACKDROP, FS_BACKDROP);
    const mainProg = link(VS_MAIN, FS_MAIN);
    if (!backdropProg || !mainProg) {
      startCanvas2DFallback();
      return;
    }

    // Backdrop triangle
    const backdropBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, backdropBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -3, -1, 1, 3, 1]), gl.STATIC_DRAW);

    // 32x32 cube-sphere faces (6,534 vertices, Uint16Array)
    const faces = [
      { right: [0, 0, -1], up: [0, 1, 0] },
      { right: [0, 0, 1], up: [0, 1, 0] },
      { right: [1, 0, 0], up: [0, 0, -1] },
      { right: [1, 0, 0], up: [0, 0, 1] },
      { right: [1, 0, 0], up: [0, 1, 0] },
      { right: [-1, 0, 0], up: [0, 1, 0] },
    ];
    const resolution = 32;
    const verticesPerFace = (resolution + 1) * (resolution + 1);
    const vertices = new Float32Array(faces.length * verticesPerFace * 3);
    const indices = new Uint16Array(faces.length * resolution * resolution * 6);
    let vOff = 0;
    let iOff = 0;

    for (let f = 0; f < faces.length; f++) {
      const right = faces[f].right;
      const up = faces[f].up;
      const forward = [
        right[1] * up[2] - right[2] * up[1],
        right[2] * up[0] - right[0] * up[2],
        right[0] * up[1] - right[1] * up[0],
      ];
      const baseIndex = vOff / 3;
      for (let row = 0; row <= resolution; row++) {
        const v = (row / resolution) * 2 - 1;
        for (let col = 0; col <= resolution; col++) {
          const u = (col / resolution) * 2 - 1;
          const x = forward[0] + right[0] * u + up[0] * v;
          const y = forward[1] + right[1] * u + up[1] * v;
          const z = forward[2] + right[2] * u + up[2] * v;
          const x2 = x * x, y2 = y * y, z2 = z * z;
          vertices[vOff]     = x * Math.sqrt(1 - y2 / 2 - z2 / 2 + (y2 * z2) / 3);
          vertices[vOff + 1] = y * Math.sqrt(1 - z2 / 2 - x2 / 2 + (z2 * x2) / 3);
          vertices[vOff + 2] = z * Math.sqrt(1 - x2 / 2 - y2 / 2 + (x2 * y2) / 3);
          vOff += 3;
        }
      }
      const rowSize = resolution + 1;
      for (let row = 0; row < resolution; row++) {
        for (let col = 0; col < resolution; col++) {
          const a = baseIndex + row * rowSize + col;
          const b = a + 1;
          const c = a + rowSize + 1;
          const d = a + rowSize;
          indices[iOff] = a; indices[iOff + 1] = b; indices[iOff + 2] = c;
          indices[iOff + 3] = a; indices[iOff + 4] = c; indices[iOff + 5] = d;
          iOff += 6;
        }
      }
    }

    const vBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vBuf);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const iBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const bPosLoc = gl.getAttribLocation(backdropProg, 'a_pos');
    const mPosLoc = gl.getAttribLocation(mainProg, 'a_pos');

    function getUniforms(prog) {
      return {
        detail: gl.getUniformLocation(prog, 'u_detail'),
        time: gl.getUniformLocation(prog, 'u_time'),
        aspect: gl.getUniformLocation(prog, 'u_aspect'),
        zoom: gl.getUniformLocation(prog, 'u_zoom'),
        morphSpeed: gl.getUniformLocation(prog, 'u_morphSpeed'),
        rotationSpeed: gl.getUniformLocation(prog, 'u_rotationSpeed'),
        gradientBalance: gl.getUniformLocation(prog, 'u_gradientBalance'),
        warp: gl.getUniformLocation(prog, 'u_warp'),
        intensity: gl.getUniformLocation(prog, 'u_intensity'),
        twist: gl.getUniformLocation(prog, 'u_twist'),
      };
    }

    const bUni = getUniforms(backdropProg);
    const mUni = getUniforms(mainProg);

    let zoomAspect = Number.NaN;
    let minimumZoom = 0.5;
    const maximumZoom = 10;

    function syncSize() {
      const renderScale = 0.35;
      const w = Math.max(1, Math.min(640, Math.floor(canvas.clientWidth * renderScale)));
      const h = Math.max(1, Math.min(1280, Math.floor(canvas.clientHeight * renderScale)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }
    syncSize();
    window.addEventListener('resize', syncSize);

    const startTime = performance.now();
    let lastFrame = 0;

    function render(now) {
      requestAnimationFrame(render);
      if (document.hidden || now - lastFrame < 33) return;
      lastFrame = now;

      syncSize();
      const cssW = Math.max(1, canvas.clientWidth);
      const cssH = Math.max(1, canvas.clientHeight);
      const aspect = cssW / cssH;

      if (zoomAspect !== aspect) {
        const diagonal = Math.sqrt(1 + aspect * aspect);
        const safeRadius = 0.72;
        const cameraDistance = 3;
        const baseFocalLength = 1.73;
        const targetCoverZoom = 4;
        const targetFocalLength = baseFocalLength * targetCoverZoom;
        const requiredRadius = (cameraDistance * diagonal) / Math.sqrt(targetFocalLength * targetFocalLength + diagonal * diagonal);
        const sphereScale = Math.max(0.82, requiredRadius / safeRadius);
        const conservativeRadius = Math.min(cameraDistance - 0.001, sphereScale * safeRadius);
        const perspectiveDepth = Math.sqrt(Math.max(0.0001, cameraDistance * cameraDistance - conservativeRadius * conservativeRadius));
        const unclampedMin = (diagonal * perspectiveDepth / (baseFocalLength * conservativeRadius)) * 1.12;
        const minCover = Math.min(maximumZoom, Math.max(0.5, unclampedMin));
        minimumZoom = Math.min(maximumZoom, Math.max(0.5, minCover * 0.65));
        zoomAspect = aspect;
      }

      const zoomProgress = Math.min(100, Math.max(0, PARAMS.zoom)) / 100;
      const zoom = Math.min(maximumZoom, Math.max(minimumZoom, minimumZoom * Math.pow(maximumZoom / minimumZoom, zoomProgress)));
      const rotationSpeed = Math.min(0.25, Math.max(0, (Math.min(100, Math.max(0, PARAMS.rotationSpeed)) / 100) * 0.25));
      const balance = Math.min(100, Math.max(-100, PARAMS.gradientBalance)) / 100;
      const t = (now - startTime) * PARAMS.timeScale;

      gl.clearColor(0, 0, 13 / 255, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1. Backdrop pass
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(backdropProg);
      gl.uniform1f(bUni.aspect, aspect);
      gl.uniform1f(bUni.gradientBalance, balance);
      gl.bindBuffer(gl.ARRAY_BUFFER, backdropBuf);
      gl.enableVertexAttribArray(bPosLoc);
      gl.vertexAttribPointer(bPosLoc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 2. 3D displaced cube-sphere pass
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.frontFace(gl.CCW);
      gl.useProgram(mainProg);
      gl.uniform1f(mUni.detail, PARAMS.detail);
      gl.uniform1f(mUni.time, t);
      gl.uniform1f(mUni.aspect, aspect);
      gl.uniform1f(mUni.zoom, zoom);
      gl.uniform1f(mUni.morphSpeed, PARAMS.morphSpeed);
      gl.uniform1f(mUni.rotationSpeed, rotationSpeed);
      gl.uniform1f(mUni.gradientBalance, balance);
      gl.uniform1f(mUni.warp, PARAMS.warp);
      gl.uniform1f(mUni.intensity, PARAMS.intensity);
      gl.uniform1f(mUni.twist, PARAMS.twist);

      gl.bindBuffer(gl.ARRAY_BUFFER, vBuf);
      gl.enableVertexAttribArray(mPosLoc);
      gl.vertexAttribPointer(mPosLoc, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iBuf);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }

    requestAnimationFrame(render);
  }

  initWebGL();
})();
