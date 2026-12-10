import * as THREE from 'three';
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import { Felt, Glass, metal } from './materials';
import { COLORS, AWNING_TILT } from './constants';

// 楼上每一种"零件"都是一个组件。
// 原来的 makeWindow({...}) → 现在写 <Window ... />，参数变成 props。

// ==================== 方块 ====================
// 原来的 box(w, h, d, material, x, y, z)
// size → boxGeometry 的 args（构造参数），position / rotation 是普通 props
export function Block({ size, position, rotation, color, receiveShadow = true, children }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow={receiveShadow}>
      <boxGeometry args={size} />
      {children ?? <Felt color={color} />}
    </mesh>
  );
}

// ==================== 窗户 ====================
// cols、rows：窗格平均分几列几行
// vSplits、hSplits：不平均分时，直接给窗棂位置（0~1 的比例，从左 / 从下算）
// t：窗框粗细；bar：中间窗棂粗细
export function Window({
  x,
  y,
  frame,
  cols = 1,
  rows = 2,
  vSplits,
  hSplits,
  w = 0.67,
  h = 0.42,
  t = 0.06,
  bar = t * 0.8,
  led, // 接在哪个 LED 上（Arduino 里的编号），没写就不参加灯光 sequence
}) {
  const d = 0.03; // 窗框厚度
  const vs = vSplits ?? Array.from({ length: cols - 1 }, (_, i) => (i + 1) / cols);
  const hs = hSplits ?? Array.from({ length: rows - 1 }, (_, j) => (j + 1) / rows);

  return (
    <group position={[x, y, 0]}>
      {/* 玻璃（夜里会亮） */}
      <Block size={[w, h, 0.01]} position={[0, 0, 0.005]}>
      <Glass led={led} />
      </Block>

      {/* 外框 */}
      <Block size={[w, t, d]} position={[0, h / 2 - t / 2, d / 2]} color={frame} />
      <Block size={[w, t, d]} position={[0, -h / 2 + t / 2, d / 2]} color={frame} />
      <Block size={[t, h, d]} position={[-w / 2 + t / 2, 0, d / 2]} color={frame} />
      <Block size={[t, h, d]} position={[w / 2 - t / 2, 0, d / 2]} color={frame} />

      {/* 中间的窗棂 */}
      {vs.map((f) => (
        <Block key={`v${f}`} size={[bar, h, d]} position={[-w / 2 + f * w, 0, d / 2]} color={frame} />
      ))}
      {hs.map((f) => (
        <Block key={`h${f}`} size={[w, bar, d]} position={[0, -h / 2 + f * h, d / 2]} color={frame} />
      ))}
    </group>
  );
}

// ==================== 白色封窗 ====================
export function Blank({ x, y, w, h, led }) {
  return (
    <Block size={[w, h, 0.012]} position={[x, y, 0.006]}>
      <Glass led={led} />
    </Block>
  );
}

// ==================== 遮阳棚 ====================
// 绕自己的上边缘旋转；开场时用 react-spring 从"收起"弹到"打开"
// band：双色遮阳棚，上面再贴一条别的颜色
export function Awning({ x, y, color, w = 0.8, h = 0.26, wire = false, band, children }) {
  const [delay] = useState(() => 1000 + Math.random() * 1400); // 每个遮阳棚打开的时间错开

  const { tilt } = useSpring({
    from: { tilt: 0 },
    to: { tilt: AWNING_TILT },
    delay,
    config: { tension: 260, friction: 10 }, // 摩擦力小 → 会弹一下，像原来的 back.out
  });

  const bandH = h * 0.35;

  return (
    <animated.group position={[x, y, 0]} rotation-x={tilt}>
      <Block size={[w, h, 0.025]} position={[0, -h / 2, 0.0125]} color={color} />

      {band && <Block size={[w, bandH, 0.01]} position={[0, -bandH / 2, 0.031]} color={band} />}

      {/* 有些遮阳棚上缝着一根铁丝 */}
      {wire && (
        <mesh position={[0, -0.04, 0.03]} rotation={[0, 0, Math.PI / 2]} material={metal}>
          <cylinderGeometry args={[0.006, 0.006, w * 0.85, 8]} />
        </mesh>
      )}
      {/* 贴在遮阳棚上的东西（比如福字），会跟着遮阳棚一起翘起来 */}
      {children}
    </animated.group>
  );
}

// ==================== 红窗里的树 ====================
// 用 Shape 画一个左右锯齿的松树剪影
export function Tree({ x, y, w, h, tiers = 5 }) {
  // useMemo：形状只算一次，不用每次渲染都重新画
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const tip = (i) => (w / 2) * (0.55 + (0.45 * i) / tiers);
    const level = (i) => h / 2 - (i / tiers) * h;

    s.moveTo(0, h / 2);
    for (let i = 1; i <= tiers; i++) {
      s.lineTo(tip(i), level(i));
      s.lineTo(tip(i) * 0.4, level(i));
    }
    for (let i = tiers; i >= 1; i--) {
      s.lineTo(-tip(i) * 0.4, level(i));
      s.lineTo(-tip(i), level(i));
    }
    s.closePath();
    return s;
  }, [w, h, tiers]);

  return (
    <mesh position={[x, y, 0.011]} castShadow>
      <extrudeGeometry args={[shape, { depth: 0.006, bevelEnabled: false }]} />
      <Felt color={COLORS.pine} />
    </mesh>
  );
}

// ==================== 小阳台 ====================
// band：阳台上面那条栏杆的颜色（不写就没有栏杆）
export function Balcony({ x, y, w, h, color, band, rail = 0.25, depth = 0.12 }) {
  const railH = h * rail;
  return (
    <group position={[x, y, 0]}>
      <Block size={[w, h, depth]} position={[0, 0, depth / 2]} color={color} />
      {band && (
        <Block
          size={[w + 0.02, railH, depth + 0.02]}
          position={[0, h / 2 - railH / 2 + 0.005, (depth + 0.02) / 2]}
          color={band}
        />
      )}
    </group>
  );
}

// ==================== 花砖 ====================
// t：最外框粗细；bar：里面斜条粗细
export function Lattice({ x, y, s = 0.42, t = 0.025, bar = 0.03 }) {
  const d = 0.03;
  const half = (s - 2 * t) / 2;
  const len = half * Math.SQRT2;
  const diag = [
    [half / 2, half / 2, -Math.PI / 4],
    [-half / 2, half / 2, Math.PI / 4],
    [-half / 2, -half / 2, -Math.PI / 4],
    [half / 2, -half / 2, Math.PI / 4],
  ];

  return (
    <group position={[x, y, 0]}>
       {/* 镂空后面的阴影 */}
      {/* <Block size={[s, s, 0.01]} position={[0, 0, 0.005]} color={COLORS.recess} /> */}

      {/* 外框 */}
      <Block size={[s, t, d]} position={[0, s / 2 - t / 2, d / 2]} color={COLORS.white} />
      <Block size={[s, t, d]} position={[0, -s / 2 + t / 2, d / 2]} color={COLORS.white} />
      <Block size={[t, s, d]} position={[-s / 2 + t / 2, 0, d / 2]} color={COLORS.white} />
      <Block size={[t, s, d]} position={[s / 2 - t / 2, 0, d / 2]} color={COLORS.white} />

      {/* 里面的菱形 */}
      {diag.map(([dx, dy, angle]) => (
        <Block
          key={`${dx},${dy}`}
          size={[len, bar, d]}
          position={[dx, dy, d / 2]}
          rotation={[0, 0, angle]}
          color={COLORS.white}
        />
      ))}

      {/* 正中间的小方块 */}
      <Block size={[0.08, 0.08, d]} position={[0, 0, d / 2]} rotation={[0, 0, Math.PI / 4]} color={COLORS.white} />
    </group>
  );
}

// ==================== 防盗窗 ====================
export function Grille({ x, y, w = 0.72, h = 0.4 }) {
  const { verticals, horizontals } = useMemo(() => {
    const out = 0.1; // 铁丝离墙多远
    const top = h / 2 + 0.08;
    const bottom = -h / 2 - 0.08;

    // 竖着的铁丝：歪歪扭扭的手工感
    const verticals = Array.from({ length: 6 }, (_, i) => {
      const wx = -w / 2 + 0.06 + (i * (w - 0.12)) / 5;
      const wobble = (i % 2 === 0 ? 1 : -1) * 0.025;
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(wx, top, 0),
        new THREE.Vector3(wx, top, out),
        new THREE.Vector3(wx + wobble, h / 4, out),
        new THREE.Vector3(wx - wobble, 0, out),
        new THREE.Vector3(wx + wobble, -h / 4, out),
        new THREE.Vector3(wx, bottom, out),
        new THREE.Vector3(wx, bottom, 0),
      ]);
    });

    // 横着缠的两根
    const horizontals = [0, 1].map(
      (k) =>
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-w / 2 - 0.05, 0.02 - k * 0.04, out),
          new THREE.Vector3(-0.1, 0.06 - k * 0.12, out + 0.01),
          new THREE.Vector3(0.1, -0.06 + k * 0.12, out + 0.01),
          new THREE.Vector3(w / 2 + 0.05, -0.02 + k * 0.04, out),
        ])
    );

    return { verticals, horizontals };
  }, [w, h]);

  return (
    <group position={[x, y, 0]}>
      {verticals.map((curve, i) => (
        <mesh key={`v${i}`} material={metal} castShadow>
          <tubeGeometry args={[curve, 48, 0.008, 6]} />
        </mesh>
      ))}
      {horizontals.map((curve, i) => (
        <mesh key={`h${i}`} material={metal} castShadow>
          <tubeGeometry args={[curve, 32, 0.008, 6]} />
        </mesh>
      ))}
    </group>
  );
}

// ==================== 晾衣绳 ====================
const CLOTHES = [
  { color: 0xc2549e, at: 0.3, w: 0.14, h: 0.18, period: 2.4, phase: 0 },
  { color: 0x76757b, at: 0.68, w: 0.1, h: 0.2, period: 2.0, phase: 0.7 },
];

// 一件衣服：useFrame 每一帧更新它的角度，在风里来回晃
// （代替原来的 AnimationMixer）
function Cloth({ position, color, w, h, period, phase }) {
  const ref = useRef();
  const time = useRef(phase); // 错开一点，两件衣服不要同步摆

  useFrame((_, delta) => {
    time.current += delta;
    const a = (time.current / period) * Math.PI * 2;
    ref.current.rotation.x = -0.2 + 0.15 * Math.cos(a); // 往外飘
    ref.current.rotation.z = -0.08 * Math.cos(a);       // 左右摆
  });

  return (
    <group ref={ref} position={position}>
      <Block size={[w, h, 0.012]} position={[0, -h / 2, 0]} color={color} />
    </group>
  );
}

export function Laundry({ x1, x2, y }) {
  const lineZ = 0.06;
  const length = x2 - x1;

  return (
    <group>
      {/* 绳子 */}
      <mesh position={[(x1 + x2) / 2, y, lineZ]} rotation={[0, 0, Math.PI / 2]} material={metal}>
        <cylinderGeometry args={[0.004, 0.004, length, 6]} />
      </mesh>

      {/* 两头钉在墙上的钩子 */}
      {[x1, x2].map((hx) => (
        <mesh key={hx} position={[hx, y, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={metal}>
          <cylinderGeometry args={[0.004, 0.004, 0.06, 6]} />
        </mesh>
      ))}

      {CLOTHES.map((cloth) => (
        <Cloth key={cloth.color} position={[x1 + length * cloth.at, y, lineZ]} {...cloth} />
      ))}
    </group>
  );
}

// ==================== 窗台上的小盆栽 ====================
export function Plant({ x, y }) {
  const ref = useRef();
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += delta;
    ref.current.rotation.z = Math.sin(time.current * 1.5) * 0.04; // 轻轻晃
  });

  return (
    <group ref={ref} position={[x, y, 0.06]}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.045, 0.045, 0.26, 16]} />
        <Felt color={0x4f9a3f} />
      </mesh>
      <Block size={[0.04, 0.07, 0.03]} position={[0.04, 0.07, 0]} color={0xd9472b} />
      <Block size={[0.035, 0.05, 0.03]} position={[-0.01, 0.06, 0.01]} color={0xd96aa8} />
    </group>
  );
}

// ==================== 福字 ====================
// 用 canvas 画一个红色菱形，中间写"福"，当作贴图（全楼共用一张）
const makeFuTexture = () => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // 红色菱形：正方形转 45°
  const side = (size / Math.SQRT2) * 0.98;
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#d42a1e';
  ctx.fillRect(-side / 2, -side / 2, side, side);
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};
const fuTexture = makeFuTexture();

// size：菱形从左角到右角的宽度
export function Fu({ x, y, z = 0.015, size = 0.18 }) {
  return (
    <mesh position={[x, y, z]}>
      <planeGeometry args={[size, size]} />
      <meshStandardMaterial map={fuTexture} transparent alphaTest={0.5} roughness={0.9} />
    </mesh>
  );
}

// ==================== 鞭炮 ====================
// 照毛毡剪的样子：几块往右上斜的红色方片，一块叠一块往下挂
// tilt：下半截往外斜，搭在阳台栏杆上
export function Firecracker({ x, y, pieces = 5, step = 0.095, w = 0.16, h = 0.14, slant = 0.5, tilt = -0.4 }) {
  return (
    <group position={[x, y, 0.01]} rotation-x={tilt}>
      {Array.from({ length: pieces }, (_, i) => {
        const last = i === pieces - 1;
        return (
          <Block
            key={i}
            size={[w, h, 0.012]}
            position={[(i % 2 ? -1 : 1) * 0.008, -0.09 - i * step, 0.006 + i * 0.001]}
            rotation={[0, 0, last ? -slant : slant]} // 最下面那块反过来斜，底下形成一个 V 口
            color={COLORS.festive}
          />
        );
      })}
    </group>
  );
}

// ==================== 喇叭 ====================
// 黑色塑料盒 + 一个圆形喇叭
export function Speaker({ x, y, w = 0.24, h = 0.48, d = 0.15 }) {
  return (
    <group position={[x, y, 0]}>
      <Block size={[w, h, d]} position={[0, 0, d / 2]}>
        <meshStandardMaterial color={0x161616} roughness={0.5} />
      </Block>
      <mesh position={[0, 0, d + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[w * 0.34, w * 0.34, 0.008, 32]} />
        <meshStandardMaterial color={0x2b2b2b} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, d + 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[w * 0.12, w * 0.12, 0.008, 24]} />
        <meshStandardMaterial color={0x0d0d0d} roughness={0.4} />
      </mesh>
    </group>
  );
}
