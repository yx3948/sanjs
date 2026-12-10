import * as THREE from 'three';
import { useMemo } from 'react';
import { useSpring, animated, easings } from '@react-spring/three';
import { Block } from './parts';
import { Felt, Glass} from './materials';
import { FrontFace, LeftFace, BackFace, RightFace } from './faces';
import Figure from './Figure';
import { COLORS, W, H, D, STAIR } from './constants';

const DOOR_L = -0.24;
const DOOR_R = 0.36;
const DOOR_H = 0.82;
const DOOR_DEPTH = 0.3; // 门洞往里凹多深
// 0.025 要和 parts.jsx 里 Lattice 的外框粗细 t 一样
const STAIR_HOLE = STAIR.size - 0.025;

// 整栋楼：楼体 + 四个面。angle 变了，整栋楼就顺滑地转过去
export default function ApartmentBuilding({ angle, playing, onFigurePress, onFigureArrive }) {
  // 楼的正面轮廓（底部中间挖一个门洞），只算一次
  const outline = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(DOOR_L, 0);
    s.lineTo(DOOR_L, DOOR_H);
    s.lineTo(DOOR_R, DOOR_H);
    s.lineTo(DOOR_R, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(W / 2, H);
    s.lineTo(-W / 2, H);
    s.closePath();
        // 在轮廓上挖三个方洞：楼梯间的花砖窗
    const half = STAIR_HOLE / 2;
    STAIR.ys.forEach((y) => {
      const hole = new THREE.Path();
      hole.moveTo(STAIR.x - half, y - half);
      hole.lineTo(STAIR.x + half, y - half);
      hole.lineTo(STAIR.x + half, y + half);
      hole.lineTo(STAIR.x - half, y + half);
      hole.closePath();
      s.holes.push(hole);
    });

    return s;
  }, []);

  // 原来的 rotateTo() + gsap.to(...) → 现在只要说"目标角度是多少"
  // from：开场时从侧面转进来
  const { rotationY } = useSpring({
    from: { rotationY: -Math.PI / 2 },
    to: { rotationY: THREE.MathUtils.degToRad(angle) },
    config: { duration: 1000, easing: easings.easeInOutCubic },
  });

  return (
    <animated.group rotation-y={rotationY}>
      {/* 楼体：Extrude 出厚度，往后挪一半让中心在原点 */}
      <mesh position={[0, 0, -D / 2]} castShadow receiveShadow>
        <extrudeGeometry args={[outline, { depth: D, bevelEnabled: false }]} />
       <Felt color={COLORS.wall} shadowSide={THREE.DoubleSide} />
      </mesh>

      {/* 门洞后半段塞一块墙，不然从背面能看到一个洞 */}
      <Block
        size={[DOOR_R - DOOR_L - 0.002, DOOR_H, D - DOOR_DEPTH]}
        position={[(DOOR_L + DOOR_R) / 2, DOOR_H / 2, -DOOR_DEPTH / 2]}
        color={COLORS.wall}
      />

           {/* 楼梯间：洞和门洞一样会打穿整栋楼，所以后半段也要堵上，
          只留前面 STAIR.depth 那么深；洞底贴一层和窗户一样的纸（晚上也会亮） */}
      {STAIR.ys.map((y,i) => (
        <group key={y}>
          {/* ① 堵洞的墙：和墙同色，从背面一直填到洞底 */}
          <Block
            size={[STAIR_HOLE, STAIR_HOLE, D - STAIR.depth]}
            position={[STAIR.x, y, -STAIR.depth / 2]}
            color={COLORS.wall}
          />
                {/* 门洞最里面贴一层深色，看起来像楼道里黑黑的（只贴在前面，背面还是墙色） */}
      <Block
        size={[DOOR_R - DOOR_L - 0.002, DOOR_H, 0.01]}
        position={[(DOOR_L + DOOR_R) / 2, DOOR_H / 2, D / 2 - DOOR_DEPTH + 0.005]}
        color={COLORS.doorway}
      />
          {/* ② 洞底那层纸 */}
          <Block
            size={[STAIR_HOLE, STAIR_HOLE, 0.01]}
            position={[STAIR.x, y, D / 2 - STAIR.depth + 0.005]}
            receiveShadow={false} // 这层纸不接收影子：花砖的影子不会落在纸上
          >
           {/* 从上到下分别接在 LED5、LED4、LED3 上 */}
            <Glass led={[5, 4, 3][i]} />
          </Block>
        </group>
      ))}
            {/* 门口的小人：点它走进门洞，触发灯光 + 声音 */}
      <Figure playing={playing} onPress={onFigurePress} onArrive={onFigureArrive} />
      <FrontFace />
      <LeftFace />
      <BackFace />
      <RightFace />
    </animated.group>
  );
}
