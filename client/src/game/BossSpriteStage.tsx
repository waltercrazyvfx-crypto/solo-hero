import { useEffect, useRef, useState } from 'react';

export type BossVisualState = 'idle' | 'impact' | 'shatter';

const SOURCE = '/images/boss-idle-reference.webp';
const ATTACK_DURATION = 2400;

// A single illustrated character is deformed continuously by a GPU shader.
// There are no contact-sheet frames, background-position cuts, or static poses.
const vertexShader = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = vec2(aPosition.x * 0.5 + 0.5, 0.5 - aPosition.y * 0.5);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const fragmentShader = `
precision mediump float;
uniform sampler2D uTexture;
uniform float uTime;
uniform float uAttack;
uniform vec2 uResolution;
uniform float uDefeated;
varying vec2 vUv;

void main() {
  vec2 p = vUv;
  float t = uTime;
  float sides = smoothstep(0.18, 0.48, abs(p.x - 0.5));
  float torso = smoothstep(0.26, 0.45, p.y) * (1.0 - smoothstep(0.79, 0.98, p.y));
  float head = smoothstep(0.46, 0.64, p.y) * (1.0 - smoothstep(0.78, 0.92, p.y));

  // Breathing bends the living body instead of moving a static picture.
  float breath = sin(t * 1.35);
  float inhale = breath * torso;
  p.y -= inhale * 0.0065;
  p.x += sin(t * 0.62) * (p.y - 0.30) * 0.004;
  p.x += sin(t * 0.95 + p.y * 6.0) * head * 0.0022;
  p.y += sin(t * 1.15 + p.x * 5.0) * head * 0.002;

  // The painted energy tendrils flow independently from the armored body.
  float wave = sin(t * 1.55 + p.y * 18.0 + p.x * 7.0);
  p.x += wave * sides * 0.0048;
  p.y += cos(t * 1.05 + p.x * 12.0) * sides * 0.0035;

  // A weighty anticipation, chest blast, and recovery envelope.
  float attack = clamp(uAttack, 0.0, 1.0);
  float release = smoothstep(0.16, 0.38, attack) * (1.0 - smoothstep(0.38, 1.0, attack));
  float charge = smoothstep(0.0, 0.22, attack) * (1.0 - smoothstep(0.22, 0.40, attack));
  p = (p - 0.51) * mix(1.0, 1.052, release) + 0.51;
  p.y -= charge * 0.006;
  p.y += release * 0.012;
  p.x += release * 0.007;
  p.y += sin(attack * 3.14159265) * torso * 0.008;

  float chestX = (p.x - 0.512) / 0.24;
  float chestY = (p.y - 0.552) / 0.27;
  float chest = exp(-(chestX * chestX + chestY * chestY) * 2.3);
  float pulse = 0.5 + 0.5 * sin(t * 2.2);
  float glow = chest * (0.035 + pulse * 0.055 + charge * 0.14 + release * 0.35);

  vec4 color = texture2D(uTexture, clamp(p, 0.001, 0.999));
  color.rgb += vec3(0.43, 0.13, 0.83) * glow;
  color.rgb += vec3(0.95, 0.65, 1.0) * chest * release * 0.45;
  float lightSweep = exp(-pow((p.x + p.y * 0.32 - fract(t * 0.075) * 1.8 + 0.35) / 0.075, 2.0));
  color.rgb += vec3(0.19, 0.11, 0.30) * lightSweep * 0.14;
  color.rgb = mix(color.rgb, vec3(0.075, 0.055, 0.10) + color.rgb * 0.26, uDefeated);
  gl_FragColor = vec4(color.rgb, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('BOSS shader unavailable');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    throw new Error('BOSS shader could not compile');
  }
  return shader;
}

export default function BossSpriteStage({
  state,
  attackKey,
  damage,
  reducedMotion,
  onAttackComplete,
}: {
  state: BossVisualState;
  attackKey: number;
  damage: number;
  reducedMotion: boolean;
  onAttackComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCompleteRef = useRef(onAttackComplete);
  const [fallback, setFallback] = useState(false);
  const [renderedFrame, setRenderedFrame] = useState(false);
  const renderedRef = useRef(false);
  const redrawRef = useRef<() => void>(() => {});
  const reducedRef = useRef(reducedMotion);
  const visualRef = useRef<{ state: BossVisualState; attackStart: number }>({ state, attackStart: 0 });
  onCompleteRef.current = onAttackComplete;

  useEffect(() => {
    reducedRef.current = reducedMotion;
    redrawRef.current();
  }, [reducedMotion]);

  useEffect(() => {
    visualRef.current.state = state;
    if (reducedMotion) redrawRef.current();
  }, [state, reducedMotion]);

  useEffect(() => {
    visualRef.current.attackStart = state === 'impact' ? performance.now() : 0;
    if (reducedMotion) redrawRef.current();
    if (state !== 'impact') return undefined;
    const timeout = window.setTimeout(() => onCompleteRef.current(), reducedMotion ? 1100 : ATTACK_DURATION + 80);
    return () => window.clearTimeout(timeout);
  }, [state, attackKey, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) { setFallback(true); return undefined; }

    let frame = 0;
    let disposed = false;
    let started = false;
    let texture: WebGLTexture | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let completing = false;
    const startedAt = performance.now();

    try {
      const vertex = compile(gl, gl.VERTEX_SHADER, vertexShader);
      const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
      program = gl.createProgram();
      if (!program) throw new Error('BOSS program unavailable');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('BOSS program link failed');
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // Start with a dark 1px texture to avoid a missing-texture flash.
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([8, 7, 16, 255]));

      const time = gl.getUniformLocation(program, 'uTime');
      const attack = gl.getUniformLocation(program, 'uAttack');
      const defeated = gl.getUniformLocation(program, 'uDefeated');
      const resolution = gl.getUniformLocation(program, 'uResolution');

      const draw = (now: number) => {
        if (disposed) return;
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        const pixelsWide = Math.max(1, Math.round(width * scale));
        const pixelsHigh = Math.max(1, Math.round(height * scale));
        if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
          canvas.width = pixelsWide;
          canvas.height = pixelsHigh;
          gl.viewport(0, 0, pixelsWide, pixelsHigh);
          gl.uniform2f(resolution, pixelsWide, pixelsHigh);
        }
        const reduced = reducedRef.current;
        const seconds = reduced ? 0 : (now - startedAt) / 1000;
        const visual = visualRef.current;
        const progress = visual.attackStart ? Math.min(1, (now - visual.attackStart) / ATTACK_DURATION) : 0;
        if (visual.attackStart && progress >= 1 && !completing) {
          completing = true;
          queueMicrotask(() => { if (!disposed) onCompleteRef.current(); });
        }
        if (!visual.attackStart) completing = false;
        if (!reduced || !started) {
          gl.uniform1f(time, seconds);
          gl.uniform1f(attack, progress);
          gl.uniform1f(defeated, visual.state === 'shatter' ? 1 : 0);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          started = true;
        }
        redrawRef.current = () => draw(performance.now());
        if (!renderedRef.current) {
          renderedRef.current = true;
          setRenderedFrame(true);
        }
        if (!reduced && !document.hidden) frame = requestAnimationFrame(draw);
      };

      const image = new Image();
      image.onload = () => {
        if (disposed) return;
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        started = false;
        if (reducedRef.current) draw(performance.now());
        else frame = requestAnimationFrame(draw);
      };
      image.onerror = () => { if (!disposed) setFallback(true); };
      image.src = SOURCE;
      const visibility = () => {
        cancelAnimationFrame(frame);
        if (!document.hidden && !reducedRef.current && !disposed && texture) frame = requestAnimationFrame(draw);
      };
      document.addEventListener('visibilitychange', visibility);
      return () => {
        disposed = true;
        redrawRef.current = () => {};
        cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', visibility);
        image.onload = null;
        image.onerror = null;
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        const extension = gl.getExtension('WEBGL_lose_context');
        extension?.loseContext();
      };
    } catch {
      setFallback(true);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      return undefined;
    }
  }, []);

  return (
    <div className={`sh-boss-stage sh-boss-state-${state}`} data-state={state} aria-label="BOSS 角色動畫">
      <canvas ref={canvasRef} className="sh-boss-rig" role="img" aria-label="紫焰魔將角色動畫" style={{ visibility: fallback ? 'hidden' : undefined }} />
      {fallback && <img className="sh-boss-rig sh-boss-rig-fallback" src={SOURCE} alt="紫焰魔將角色" draggable={false} />}
      <div className="sh-boss-orbit sh-boss-orbit-a" />
      <div className="sh-boss-orbit sh-boss-orbit-b" />
      {state === 'impact' && <div className="sh-boss-energy-burst" key={`burst-${attackKey}`} />}
      <div className="sh-boss-scan" />
      <div className="sh-boss-crosshair" aria-hidden="true"><i /><i /></div>
      <span className="sh-boss-readout">RIG // {state.toUpperCase()}</span>
      {state === 'impact' && <span className="sh-boss-damage" key={attackKey}>−{damage} DMG</span>}
      {state === 'shatter' && <span className="sh-boss-cleared-sigil">TARGET DOWN</span>}
      {!renderedFrame && !fallback && <img className="sh-boss-rig sh-boss-rig-fallback" src={SOURCE} alt="" aria-hidden="true" />}
    </div>
  );
}
