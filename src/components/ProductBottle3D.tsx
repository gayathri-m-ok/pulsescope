'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { increment3DRotation } from '@/utils/telemetry';

export interface ProductBottle3DProps {
  type?: string;
  name: string;
  c1?: string;
  c2?: string;
  ingredients?: readonly string[] | string[];
  directions?: string;
  className?: string;
  /** Mount the WebGL canvas immediately (pre-warm) instead of waiting for the viewport */
  eager?: boolean;
}

type BottleKind = 'serum' | 'jar' | 'sunscreen' | 'cleanser';

const SURFACE: Record<BottleKind, string> = {
  cleanser: '#F2CFAF',
  jar: '#EFE4D6',
  sunscreen: '#EFE2D0',
  serum: '#F7EFE4',
};

const VOLUME: Record<BottleKind, string> = {
  cleanser: '100ml / 3.4 fl oz',
  serum: '30ml / 1.0 fl oz',
  jar: '50ml / 1.7 fl oz',
  sunscreen: '50ml / 1.7 fl oz',
};

const PRODUCT_LINES: Record<BottleKind, [string, string]> = {
  cleanser: ['CLEANSER', 'FACE WASH'],
  serum: ['VITAMIN C', 'SERUM'],
  jar: ['CREAM', ''],
  sunscreen: ['SUNSCREEN', ''],
};

const BARCODE_BASE: Record<BottleKind, string> = {
  serum: '890612488101',
  jar: '890612488102',
  cleanser: '890612488103',
  sunscreen: '890612488104',
};

function getDefaultDirections(name: string, type?: string): string {
  const key = `${name} ${type || ''}`.toLowerCase();

  if (key.includes('cleanser') || key.includes('wash') || key.includes('tube')) {
    return 'Massage 1–2 pumps onto damp skin for 30 seconds. Rinse with lukewarm water morning and evening.';
  }

  if (key.includes('serum') || key.includes('vitamin') || key.includes('dropper')) {
    return 'Press 2–3 drops onto clean, slightly damp skin before moisturizer. Use daily AM & PM.';
  }

  if (key.includes('cream') || key.includes('moistur') || key.includes('jar')) {
    return 'Warm a pearl-sized amount between fingertips and press gently over face and neck.';
  }

  return 'Apply generously as the final morning step 15 minutes before sun exposure. Reapply every 2 hours.';
}

/* ---------------------------------------------
   Canvas helpers
--------------------------------------------- */

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = `${line}${words[i]} `;

    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y);
      line = `${words[i]} `;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }

  ctx.fillText(line.trim(), x, y);

  return y + lineHeight;
}

/* EAN-13 ------------------------------------------------ */

const EAN_L = [
  '0001101', '0011001', '0010011', '0111101', '0100011',
  '0110001', '0101111', '0111011', '0110111', '0001011',
];

const EAN_G = [
  '0100111', '0110011', '0011011', '0100001', '0011101',
  '0111001', '0000101', '0010001', '0001001', '0010111',
];

const EAN_R = [
  '1110010', '1100110', '1101100', '1000010', '1011100',
  '1001110', '1010000', '1000100', '1001000', '1110100',
];

const EAN_PARITY = [
  'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
  'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL',
];

function buildEan13(base12: string): { digits: string; modules: string } {
  const d = base12.split('').map(Number);

  const sum = d.reduce(
    (acc, n, i) => acc + n * (i % 2 === 0 ? 1 : 3),
    0
  );

  const digits = `${base12}${(10 - (sum % 10)) % 10}`;
  const all = digits.split('').map(Number);
  const parity = EAN_PARITY[all[0]];

  let modules = '101';

  for (let i = 0; i < 6; i += 1) {
    modules += (parity[i] === 'L' ? EAN_L : EAN_G)[all[i + 1]];
  }

  modules += '01010';

  for (let i = 7; i < 13; i += 1) {
    modules += EAN_R[all[i]];
  }

  modules += '101';

  return { digits, modules };
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  base12: string,
  x: number,
  y: number
) {
  const { digits, modules } = buildEan13(base12);

  const unit = 3;
  const quiet = 24;
  const barH = 96;
  const guardExtra = 12;
  const boxW = 360;
  const boxH = barH + guardExtra + 54;

  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(x, y, boxW, boxH);

  ctx.fillStyle = '#1B1715';

  const startX = x + quiet;

  for (let i = 0; i < modules.length; i += 1) {
    if (modules[i] !== '1') continue;

    const isGuard = i < 3 || (i >= 45 && i < 50) || i >= 92;

    ctx.fillRect(
      startX + i * unit,
      y + 10,
      unit,
      barH + (isGuard ? guardExtra : 0)
    );
  }

  ctx.font = '600 18px "Courier New", monospace';
  ctx.textAlign = 'center';

  ctx.fillText(digits[0], x + quiet - 12, y + barH + guardExtra + 38);

  ctx.fillText(
    digits.slice(1, 7).split('').join(' '),
    startX + 24 * unit,
    y + barH + guardExtra + 38
  );

  ctx.fillText(
    digits.slice(7).split('').join(' '),
    startX + 71 * unit,
    y + barH + guardExtra + 38
  );

  ctx.textAlign = 'left';

  return { w: boxW, h: boxH, digits };
}

/* ---------------------------------------------
   Label texture drawing
--------------------------------------------- */

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  (ctx as unknown as { letterSpacing: string }).letterSpacing = `${px}px`;
}

function drawLabel(
  canvas: HTMLCanvasElement,
  ingredients: readonly string[] | string[],
  directions: string,
  kind: BottleKind
) {
  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const ink = '#28221F';
  const muted = '#6E6258';
  const gold = '#9B8067';

  // Artwork is authored on a 2048 x 1024 grid; the backing canvas is 1024 x 512
  // (75% less texture memory), so scale the drawing context to match.
  const LABEL_W = 2048;
  const LABEL_H = 1024;

  ctx.setTransform(canvas.width / LABEL_W, 0, 0, canvas.height / LABEL_H, 0, 0);

  ctx.clearRect(0, 0, LABEL_W, LABEL_H);

  ctx.fillStyle = SURFACE[kind];
  ctx.fillRect(0, 0, LABEL_W, LABEL_H);

  if (kind === 'serum') {
    ctx.strokeStyle = '#D9CBB9';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, LABEL_W - 48, LABEL_H - 48);
  }

  /* FRONT: minimalist direct print */

  const [line1, line2] = PRODUCT_LINES[kind];
  const stretch = kind === 'cleanser' ? 1.35 : kind === 'jar' ? 0.56 : 1;

  ctx.save();

  ctx.translate(512, 0);
  ctx.scale(stretch, 1);
  ctx.translate(-512, 0);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#241E1B';
  ctx.font = '400 84px Georgia, serif';

  setSpacing(ctx, 8);
  ctx.fillText('AURELIA', 512, 245);

  ctx.fillStyle = '#4A4039';
  ctx.font = '400 36px sans-serif';

  setSpacing(ctx, 9);
  ctx.fillText('Botanics', 512, 302);

  setSpacing(ctx, 2);

  ctx.fillStyle = '#241E1B';
  ctx.font = '500 32px sans-serif';
  // A single product line is centered in the lower open area; two lines keep the 675 / 718 layout
  ctx.fillText(line1, 512, line2 ? 675 : 700);

  if (line2) {
    ctx.fillStyle = '#4A4039';
    ctx.font = '400 26px sans-serif';
    ctx.fillText(line2, 512, 718);
  }

  setSpacing(ctx, 0);

  // The jar front stays minimal: no volume line
  if (kind !== 'jar') {
    ctx.fillStyle = '#4A4039';
    ctx.font = '400 24px sans-serif';
    ctx.fillText(VOLUME[kind], 512, 835);
  }

  ctx.restore();

  /* BACK: centered at x = 1536 */

  ctx.textAlign = 'left';

  const backX = 1120;
  const maxW = 820;

  ctx.fillStyle = gold;
  ctx.font = '700 25px sans-serif';
  ctx.fillText('KEY BOTANICAL INGREDIENTS', backX, 175);

  ctx.fillStyle = ink;
  ctx.font = '400 31px Georgia, serif';

  const ingText =
    ingredients && ingredients.length > 0
      ? ingredients.join('  •  ')
      : 'Cold-Pressed Oat Lipids • Centella Asiatica • Panthenol • Squalane';

  let cursorY = wrapCanvasText(
    ctx,
    ingText,
    backX,
    232,
    maxW,
    44
  );

  cursorY += 28;

  ctx.fillStyle = gold;
  ctx.font = '700 25px sans-serif';
  ctx.fillText('DIRECTIONS FOR USE', backX, cursorY);

  cursorY += 52;

  ctx.fillStyle = ink;
  ctx.font = '400 30px sans-serif';

  cursorY = wrapCanvasText(
    ctx,
    directions,
    backX,
    cursorY,
    maxW,
    44
  );

  cursorY += 32;

  ctx.fillStyle = gold;
  ctx.font = '700 25px sans-serif';
  ctx.fillText('BARRIER-SAFE STANDARDS', backX, cursorY);

  cursorY += 48;

  ctx.fillStyle = muted;
  ctx.font = '400 26px sans-serif';

  cursorY = wrapCanvasText(
    ctx,
    'Small-batch cold extraction. Free from parabens, sulfates, silicones, and synthetic dyes. Recyclable packaging.',
    backX,
    cursorY,
    maxW,
    38
  );

  const barTop = Math.min(Math.max(cursorY + 6, 760), 800);
  const bc = drawBarcode(ctx, BARCODE_BASE[kind], backX, barTop);
  const sideX = backX + bc.w + 36;

  ctx.fillStyle = gold;
  ctx.font = '700 25px sans-serif';
  ctx.fillText('NET WT.', sideX, barTop + 52);

  ctx.fillStyle = ink;
  ctx.font = '500 30px "Courier New", monospace';
  ctx.fillText(VOLUME[kind], sideX, barTop + 94);

  ctx.fillStyle = muted;
  ctx.font = '600 26px "Courier New", monospace';
  ctx.fillText('BATCH AUR-26B', sideX, barTop + 140);

  ctx.fillStyle = gold;
  ctx.font = '600 24px sans-serif';
  ctx.fillText('AURELIA BOTANICS', backX, 990);
}

function createLabelTexture(
  ingredients: readonly string[] | string[],
  directions: string,
  kind: BottleKind
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');

  canvas.width = 1024;
  canvas.height = 512;

  drawLabel(canvas, ingredients, directions, kind);

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  texture.wrapS = THREE.RepeatWrapping;
  texture.offset.x = 0.25;
  texture.needsUpdate = true;

  return texture;
}

/* ---------------------------------------------
   Pinched squeeze-tube geometry
--------------------------------------------- */

function createPinchedTubeGeometry(
  height = 2.08,
  radialSegs = 48,
  heightSegs = 48
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const ring = (t: number) => {
    const rx = 0.39 + (0.56 - 0.39) * t;
    const rz = 0.39 + (0.032 - 0.39) * t;

    return {
      rx,
      rz,
      y: -height / 2 + t * height,
    };
  };

  for (let j = 0; j <= heightSegs; j += 1) {
    const t = j / heightSegs;
    const { rx, rz, y } = ring(t);

    for (let i = 0; i <= radialSegs; i += 1) {
      const u = i / radialSegs;
      const a = u * Math.PI * 2;

      positions.push(
        Math.sin(a) * rx,
        y,
        Math.cos(a) * rz
      );

      uvs.push(u, t);
    }
  }

  const row = radialSegs + 1;

  for (let j = 0; j < heightSegs; j += 1) {
    for (let i = 0; i < radialSegs; i += 1) {
      const a = j * row + i;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;

      indices.push(a, b, c, b, d, c);
    }
  }

  const addCap = (t: number, up: boolean) => {
    const { rx, rz, y } = ring(t);
    const start = positions.length / 3;

    positions.push(0, y, 0);
    uvs.push(0.05, t);

    for (let i = 0; i <= radialSegs; i += 1) {
      const a = (i / radialSegs) * Math.PI * 2;

      positions.push(
        Math.sin(a) * rx,
        y,
        Math.cos(a) * rz
      );

      uvs.push(0.05, t);
    }

    for (let i = 0; i < radialSegs; i += 1) {
      if (up) {
        indices.push(start, start + 1 + i, start + 2 + i);
      } else {
        indices.push(start, start + 2 + i, start + 1 + i);
      }
    }
  };

  addCap(1, true);
  addCap(0, false);

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );

  geometry.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function PinchedTube({
  labelTex,
}: {
  labelTex: THREE.CanvasTexture;
}) {
  const geometry = useMemo(
    () => createPinchedTubeGeometry(),
    []
  );

  useEffect(
    () => () => geometry.dispose(),
    [geometry]
  );

  return (
    <mesh geometry={geometry} castShadow>
      <meshPhysicalMaterial
        map={labelTex}
        roughness={0.48}
        clearcoat={0.14}
        clearcoatRoughness={0.45}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}

function createThumbArchShape(
  width: number,
  height: number
): THREE.Shape {
  const shape = new THREE.Shape();

  const radius = width / 2;
  const rise = height - radius;

  shape.moveTo(-radius, 0);
  shape.lineTo(-radius, rise);
  shape.quadraticCurveTo(-radius, height, 0, height);
  shape.quadraticCurveTo(radius, height, radius, rise);
  shape.lineTo(radius, 0);
  shape.closePath();

  return shape;
}

/* ---------------------------------------------
   3D bottle
--------------------------------------------- */

function BottleMesh({
  kind,
  labelTex,
  isInteracting,
}: {
  kind: BottleKind;
  labelTex: THREE.CanvasTexture;
  isInteracting: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const group = groupRef.current;

    if (!group) return;
    if (isInteracting) return;

    group.rotation.y += delta * 0.24;
  });

  if (kind === 'serum') {
    // 30ml Boston round: body bottom is local y = -1.0, so scale 0.68 at y = -0.48 rests at -1.16
    return (
      <group
        ref={groupRef}
        position={[0, -0.48, 0]}
        rotation={[0, 0, 0]}
        scale={0.68}
      >
        {/* Slim straight-sided translucent amber glass body */}
        <mesh position={[0, -0.29, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 1.42, 48]} />
          <meshPhysicalMaterial
            color="#5A2D14"
            roughness={0.14}
            metalness={0.05}
            transmission={0.42}
            thickness={0.8}
            clearcoat={1}
          />
        </mesh>

        {/* Soft matte wrap-around cream paper label */}
        <mesh position={[0, -0.31, 0]}>
          <cylinderGeometry args={[0.485, 0.485, 1.04, 48, 1, true]} />
          <meshStandardMaterial map={labelTex} roughness={0.7} />
        </mesh>

        {/* Rounded, sloped Boston-round shoulder */}
        <mesh position={[0, 0.373, 0]} scale={[1, 0.52, 1]}>
          <sphereGeometry args={[0.48, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
          <meshPhysicalMaterial
            color="#5A2D14"
            roughness={0.14}
            clearcoat={1}
            transmission={0.42}
            thickness={0.8}
          />
        </mesh>

        {/* Short glass neck */}
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.23, 0.25, 0.16, 48]} />
          <meshPhysicalMaterial color="#5A2D14" roughness={0.14} clearcoat={1} />
        </mesh>

        {/* Ribbed matte black screw collar */}
        <mesh position={[0, 0.86, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.25, 64]} />
          <meshStandardMaterial color="#231F1E" roughness={0.76} />
        </mesh>

        {Array.from({ length: 32 }, (_, index) => {
          const angle = (index / 32) * Math.PI * 2;

          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 0.26, 0.86, Math.sin(angle) * 0.26]}
            >
              <cylinderGeometry args={[0.006, 0.006, 0.21, 6]} />
              <meshStandardMaterial color="#171514" roughness={0.8} />
            </mesh>
          );
        })}

        {/* Smooth rounded matte black rubber bulb */}
        <mesh position={[0, 1.14, 0]}>
          <cylinderGeometry args={[0.15, 0.19, 0.34, 48]} />
          <meshStandardMaterial color="#231F1E" roughness={0.72} />
        </mesh>

        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.17, 32, 24]} />
          <meshStandardMaterial color="#231F1E" roughness={0.72} />
        </mesh>
      </group>
    );
  }

  if (kind === 'jar') {
    // Body bottom is local y = -0.725, so scale 0.76 at y = -0.61 rests at about -1.16
    return (
      <group
        ref={groupRef}
        position={[0, -0.61, 0]}
        rotation={[0, 0, 0]}
        scale={0.76}
      >
        {/* Low-profile, thick-walled frosted ivory-beige jar */}
        <mesh position={[0, -0.15, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.88, 1.15, 48]} />
          <meshPhysicalMaterial
            color="#EFE4D6"
            roughness={0.42}
            transmission={0.25}
            thickness={0.9}
            clearcoat={0.45}
          />
        </mesh>

        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.925, 0.895, 0.88, 48, 1, true]} />
          <meshStandardMaterial map={labelTex} roughness={0.7} />
        </mesh>

        {/* Glossy jet-black screw lid, flush with the jar wall */}
        <mesh position={[0, 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.92, 0.92, 0.36, 48]} />
          <meshPhysicalMaterial
            color="#141211"
            roughness={0.16}
            metalness={0.12}
            clearcoat={0.95}
          />
        </mesh>

        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[0.91, 0.91, 0.08, 48]} />
          <meshPhysicalMaterial
            color="#141211"
            roughness={0.2}
            metalness={0.12}
            clearcoat={0.9}
          />
        </mesh>
      </group>
    );
  }

  if (kind === 'cleanser') {
    // Raised +0.08 so the tube base sits on the stone-contact plane at y = -1.16
    return (
      <group
        ref={groupRef}
        position={[0, 0.005, 0]}
        rotation={[0, 0, 0]}
        scale={0.82}
      >
        <PinchedTube labelTex={labelTex} />

        <mesh position={[0, 1.095, 0]} castShadow>
          <boxGeometry args={[1.12, 0.12, 0.064]} />
          <meshStandardMaterial color="#E5BE9B" roughness={0.62} />
        </mesh>

        {Array.from({ length: 27 }, (_, index) => (
          <mesh
            key={index}
            position={[-0.52 + index * 0.04, 1.095, 0]}
          >
            <boxGeometry args={[0.009, 0.122, 0.055]} />
            <meshStandardMaterial color="#E4C3A5" roughness={0.72} />
          </mesh>
        ))}

        <mesh position={[0, -1.052, 0]}>
          <cylinderGeometry args={[0.39, 0.39, 0.012, 64]} />
          <meshStandardMaterial color="#1B1918" roughness={0.8} />
        </mesh>

        <mesh position={[0, -1.23, 0]} castShadow>
          <cylinderGeometry args={[0.39, 0.375, 0.38, 64]} />
          <meshStandardMaterial color="#231F1E" roughness={0.76} />
        </mesh>

        <mesh
          position={[0, -1.29, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.387, 0.004, 12, 64]} />
          <meshStandardMaterial color="#110F0E" roughness={0.82} />
        </mesh>

        <mesh position={[0, -1.22, 0.382]}>
          <shapeGeometry args={[createThumbArchShape(0.20, 0.13)]} />
          <meshStandardMaterial color="#332F2D" roughness={0.82} />
        </mesh>

        <mesh position={[0, -1.22, 0.383]}>
          <shapeGeometry args={[createThumbArchShape(0.15, 0.09)]} />
          <meshStandardMaterial color="#12100F" roughness={0.88} />
        </mesh>
      </group>
    );
  }

  // Slender cylindrical pump bottle: body bottom is local y = -1.257, so scale 0.80 at y = -0.155 rests at -1.16
  return (
    <group
      ref={groupRef}
      position={[0, -0.155, 0]}
      rotation={[0, 0, 0]}
      scale={0.8}
    >
      {/* Narrow straight-sided frosted creamy peach-beige body */}
      <mesh position={[0, -0.237, 0]} castShadow>
        <cylinderGeometry args={[0.39, 0.39, 2.04, 48]} />
        <meshPhysicalMaterial
          color="#EFE2D0"
          roughness={0.38}
          transmission={0.2}
          thickness={0.75}
          clearcoat={0.5}
        />
      </mesh>

      <mesh position={[0, -0.257, 0]}>
        <cylinderGeometry args={[0.395, 0.395, 1.56, 48, 1, true]} />
        <meshStandardMaterial map={labelTex} roughness={0.68} />
      </mesh>

      {/* Thin shiny metallic gold ring */}
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.392, 0.392, 0.055, 48]} />
        <meshStandardMaterial color="#D4AF7A" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Pump stem and actuator inside the overcap */}
      <mesh position={[0, 0.93, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.18, 32]} />
        <meshStandardMaterial color="#E9E0D5" roughness={0.5} />
      </mesh>

      <mesh position={[0, 1.04, 0]}>
        <boxGeometry args={[0.25, 0.08, 0.16]} />
        <meshStandardMaterial color="#E9E0D5" roughness={0.5} />
      </mesh>

      {/* Flush-fitting tall cylindrical frosted overcap */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.39, 0.39, 0.58, 64]} />
        <meshPhysicalMaterial
          color="#EFE2D0"
          roughness={0.36}
          transmission={0.3}
          thickness={0.5}
          clearcoat={0.5}
          transparent
          opacity={0.88}
        />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------
   Touch scroll fix
   OrbitControls forces `touch-action: none` on the canvas when it
   connects, which blocks vertical page scroll on phones. Re-apply
   `pan-y` after the controls attach so vertical swipes scroll the page
   while horizontal drags still rotate the bottle.
--------------------------------------------- */

function TouchScrollFix() {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = 'pan-y';

    const raf = requestAnimationFrame(() => {
      el.style.touchAction = 'pan-y';
    });

    return () => cancelAnimationFrame(raf);
  }, [gl]);

  return null;
}

/* ---------------------------------------------
   WebGL cleanup: free the renderer + GL context when the canvas unmounts
--------------------------------------------- */

function GLCleanup() {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    return () => {
      gl.dispose();
      gl.forceContextLoss();
    };
  }, [gl]);

  return null;
}

/* ---------------------------------------------
   Public component
--------------------------------------------- */

const NO_INGREDIENTS: readonly string[] = [];

function getScrollParent(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;

  while (node) {
    if (/(auto|scroll|overlay)/.test(window.getComputedStyle(node).overflowY)) return node;
    node = node.parentElement;
  }

  return null;
}

export default function ProductBottle3D({
  type,
  name,
  ingredients = NO_INGREDIENTS,
  directions,
  className = 'h-[340px] w-full sm:h-[400px]',
  eager = false,
}: ProductBottle3DProps) {
  const [isInteracting, setIsInteracting] = useState(false);

  // Only keep a live WebGL context while the card is near the viewport
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(eager);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    // Inside Mode A/B the page scrolls in a fixed container, so observe against that
    // container (otherwise rootMargin would be clipped by the container's own bounds).
    const root = getScrollParent(el);
    let seen = false;

    // Pre-warm: mount once the card is within 750px
    const enter = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          seen = true;
          setInView(true);
        }
      },
      { root, rootMargin: '750px 0px' }
    );

    // Dispose once it is more than 900px away (eager cards stay until first seen)
    const leave = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && seen) setInView(false);
      },
      { root, rootMargin: '900px 0px' }
    );

    enter.observe(el);
    leave.observe(el);

    return () => {
      enter.disconnect();
      leave.disconnect();
    };
  }, []);

  const kind = useMemo<BottleKind>(() => {
    const key = `${name} ${type || ''}`.toLowerCase();

    if (
      key.includes('serum') ||
      key.includes('vitamin') ||
      key.includes('dropper')
    ) {
      return 'serum';
    }

    if (
      key.includes('cream') ||
      key.includes('moistur') ||
      key.includes('jar')
    ) {
      return 'jar';
    }

    if (
      key.includes('cleanser') ||
      key.includes('wash') ||
      key.includes('tube')
    ) {
      return 'cleanser';
    }

    return 'sunscreen';
  }, [name, type]);

  const resolvedDirections =
    directions || getDefaultDirections(name, type);

  const ingredientsKey = ingredients.join('\u0001');

  const labelTex = useMemo(
    () =>
      createLabelTexture(
        ingredientsKey ? ingredientsKey.split('\u0001') : [],
        resolvedDirections,
        kind
      ),
    [ingredientsKey, resolvedDirections, kind]
  );

  useEffect(() => {
    return () => {
      labelTex.dispose();
    };
  }, [labelTex]);

  return (
    <div ref={wrapRef} className={`relative select-none ${className}`}>
      {inView && (
      <Canvas
        dpr={[1, 1.5]}
        frameloop="always"
        camera={{
          position: [0, 0.12, 5.6],
          fov: 34,
        }}
        gl={{
          antialias: true,
          alpha: true,
        }}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 0.94;
        }}
        className="cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={0.95} />

        <Environment
          preset="apartment"
          environmentIntensity={0.38}
        />

        <directionalLight
          position={[4, 6, 5]}
          intensity={1.45}
          color="#FFF4E2"
        />

        <directionalLight
          position={[-4, 1, -3]}
          intensity={0.65}
          color="#E8B996"
        />

        <BottleMesh
          kind={kind}
          labelTex={labelTex}
          isInteracting={isInteracting}
        />

        <ContactShadows
          position={[0, -1.16, 0]}
          opacity={0.46}
          scale={2.5}
          blur={1.5}
          far={2.2}
          color="#231A13"
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.6}
          maxPolarAngle={Math.PI / 1.75}
          rotateSpeed={0.75}
          onStart={() => {
            increment3DRotation();
            setIsInteracting(true);
          }}
          onEnd={() => {
            setIsInteracting(false);
          }}
        />

        <TouchScrollFix />
        <GLCleanup />
      </Canvas>
      )}
    </div>
  );
}