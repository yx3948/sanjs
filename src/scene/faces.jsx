import { Window, Blank, Awning, Tree, Balcony, Lattice, Grille, Laundry, Plant, Fu, Firecracker, Speaker } from './parts';
import { COLORS, W, D, STAIR } from './constants';

// 每个面是一个 group，放在楼的那一面上，并且转到"面朝外"。
// 在每个面里：x 往右、y 往上、z 往外 —— 就像正对着那一面的照片。
function Face({ position, rotationY, children }) {
  return (
    <group position={position} rotation-y={rotationY}>
      {children}
    </group>
  );
}

// ==================== 正面 ====================
const LEFT = -0.72;
const RIGHT = 0.75;
const WIN_H = 0.4;
const awningY = (wy) => wy + WIN_H / 2 + 0.26; // 遮阳棚挂在窗户上方

export function FrontFace() {
  return (
    <Face position={[0, 0, D / 2]} rotationY={0}>
      {/* 左边一列 */}
      <Awning x={LEFT} y={awningY(2.8)} w={0.78} h={0.3} color={COLORS.olive}/>
      <Window x={LEFT} y={2.84} frame={COLORS.white} cols={1} rows={2} led={6} />

      <Awning x={LEFT} y={awningY(2.1)} w={0.72} h={0.22} color={COLORS.red} wire />
      <Window x={LEFT} y={2.2} frame={COLORS.blue} cols={2} rows={2} />

      <Awning x={-0.7} y={awningY(1.4)} w={0.75} h={0.25} color={COLORS.olive} />
      <Window x={LEFT} y={1.47} frame={COLORS.white} cols={2} rows={2} />

      <Laundry x1={-0.62} x2={-0.26} y={1.2} />
      <Window x={LEFT} y={0.74} frame={COLORS.white} cols={1} rows={2} led={1} />

     { /* 中间一列：楼梯间的三块花砖（墙上的洞在 ApartmentBuilding.jsx 里挖） */}
      {STAIR.ys.map((y) => (
        <Lattice key={y} x={STAIR.x} y={y} s={STAIR.size} />
      ))}

      {/* 右边一列 */}
      <Awning x={RIGHT} y={awningY(2.98)} w={0.85} h={0.45} color={COLORS.olive}/>
      <Window x={RIGHT} y={2.87} frame={COLORS.yellow} cols={2} rows={2} />
      <Plant x={RIGHT + 0.2} y={2.6}/>

      <Window x={RIGHT} y={2.2} frame={COLORS.white} cols={3} rows={1} />
      <Grille x={RIGHT} y={2.2} w={0.65} h={0.3} />

      <Awning x={RIGHT} y={awningY(1.43)} h={0.3} color={COLORS.awningBlue} wire />
      <Window x={RIGHT} y={1.43} frame={COLORS.blue} cols={1} rows={2} led={2} />

      <Awning x={RIGHT} y={awningY(0.7)} w={0.71} h={0.3} color={COLORS.olive} />
      <Window x={RIGHT} y={0.74} frame={COLORS.yellow} cols={2} rows={2} />
    </Face>
  );
}

// ==================== 左侧面 ====================
export function LeftFace() {
  return (
    <Face position={[-W / 2, 0, 0]} rotationY={-Math.PI / 2}>
      <Blank x={-0.05} y={3.14} w={0.56} h={0.43} />
      <Balcony x={-0.05} y={2.765} w={0.72} h={0.3} color={COLORS.brown} band={COLORS.olive} rail={0.35} />
      <Window x={-0.05} y={2.16} w={0.68} h={0.82} frame={COLORS.red} cols={2} rows={1} t={0.075} />
      <Tree x={0} y={2.12} w={0.5} h={0.6} />

      <Blank x={-0.05} y={1.5} w={0.54} h={0.4} />
      <Fu x={-0.04} y={1.46} size={0.3} />
      <Balcony x={-0.04} y={1.15} w={0.78} h={0.36} color={COLORS.brown} />
      <Window x={-0.04} y={0.5} w={0.66} h={0.83} frame={COLORS.grey} cols={2} rows={1} t={0.1} bar={0.1} />
    </Face>
  );
}

// ==================== 背面 ====================
export function BackFace() {
  return (
    <Face position={[0, 0, -D / 2]} rotationY={Math.PI}>
      {/* 第 1 层 */}
      <Awning x={-0.54} y={3.45} w={1.04} h={0.5} color={COLORS.olive} />
      <Window x={-0.55} y={2.92} w={1.0} h={0.32} frame={COLORS.yellow} rows={1} vSplits={[0.65]} />
      <Awning x={0.57} y={3.39} w={1.1} h={0.32} color={COLORS.olive} />
      <Window x={0.55} y={2.95} w={1.07} h={0.37} frame={COLORS.white} rows={3} vSplits={[0.35]} />

      {/* 第 2 层 */}
      <Window x={-0.54} y={2.32} w={0.9} h={0.31} frame={COLORS.white} rows={2} vSplits={[0.63]} />
      <Awning x={0.58} y={2.7} w={1.11} h={0.27} color={COLORS.red} />
      <Window x={0.56} y={2.27} w={1.12} h={0.35} frame={COLORS.blue} vSplits={[0.33, 0.69]} hSplits={[0.64]} />

      {/* 第 3 层 */}
      <Awning x={-0.52} y={1.97} w={1.01} h={0.35} color={COLORS.awningBlue} wire />
      <Window x={-0.5} y={1.51} w={0.92} h={0.27} frame={COLORS.yellow} rows={2} vSplits={[0.6]} />
      <Awning x={0.52} y={1.97} w={1.02} h={0.25} color={COLORS.olive} />
      <Window x={0.53} y={1.57} w={1.05} h={0.39} frame={COLORS.white} rows={2} vSplits={[0.45]} />

      {/* 第 4 层 */}
      <Awning x={-0.54} y={1.12} w={1.04} h={0.38} color={COLORS.olive} />
      <Window x={-0.52} y={0.73} w={0.94} h={0.49} frame={COLORS.blue} rows={2} vSplits={[0.68, 0.83]} hSplits={[0.74]} />
      <Window x={0.56} y={0.74} w={0.97} h={0.36} frame={COLORS.white} cols={3} rows={1} />
      <Grille x={0.55} y={0.76} w={0.87} h={0.22} />
    </Face>
  );
}

// ==================== 右侧面 ====================
export function RightFace() {
  return (
    <Face position={[W / 2, 0, 0]} rotationY={Math.PI / 2}>
      {/* 4 楼：灰遮阳棚（右下角贴着一个福）+ 黄窗 */}
      <Awning x={-0.03} y={3.45} w={0.84} h={0.42} color={COLORS.grey}>
        <Fu x={0.35} y={-0.37} z={0.027} size={0.3} />
      </Awning>
      <Window x={-0.02} y={2.95} w={0.67} h={0.6} frame={COLORS.yellow} cols={2} rows={1} t={0.08} />

      {/* 3 楼：喇叭 + 白窗 + 鞭炮 + 橄榄绿阳台（上面一条棕色栏杆） */}
      <Speaker x={-0.41} y={2.4} />
      <Blank x={0} y={2.42} w={0.62} h={0.36} />
      <Firecracker x={0.11} y={2.6} />
      <Balcony x={-0.05} y={2.09} w={0.74} h={0.44} color={COLORS.olive} band={COLORS.brown} />

      {/* 2 楼：青蓝窗 */}
      <Window x={-0.02} y={1.42} w={0.64} h={0.82} frame={COLORS.teal} cols={2} rows={1} t={0.08} />

      {/* 1 楼：黄窗（两格各贴一个福）+ 浅蓝阳台 */}
      <Window x={-0.02} y={0.56} w={0.58} h={0.8} frame={COLORS.yellow} cols={2} rows={1} />
      <Fu x={-0.14} y={0.78} size={0.22} />
      <Fu x={0.14} y={0.78} size={0.22} />
      <Balcony x={-0.02} y={0.37} w={0.78} h={0.44} color={COLORS.balcony} />
    </Face>
  );
}