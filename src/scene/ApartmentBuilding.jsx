import * as THREE from 'three';
import { useMemo } from 'react';
import { useSpring, animated, easings } from '@react-spring/three';
import { Block } from './parts';
import { Felt } from './materials';
import { FrontFace, LeftFace, BackFace, RightFace } from './faces';
import { COLORS, W, H, D } from './constants';

const DOOR_L = -0.24;
const DOOR_R = 0.36;
const DOOR_H = 0.82;
const DOOR_DEPTH = 0.3; // 门洞往里凹多深

// 整栋楼：楼体 + 四个面。angle 变了，整栋楼就顺滑地转过去
export default function ApartmentBuilding({ angle }) {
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
        <Felt color={COLORS.wall} />
      </mesh>

      {/* 门洞后半段塞一块墙，不然从背面能看到一个洞 */}
      <Block
        size={[DOOR_R - DOOR_L - 0.002, DOOR_H, D - DOOR_DEPTH]}
        position={[(DOOR_L + DOOR_R) / 2, DOOR_H / 2, -DOOR_DEPTH / 2]}
        color={COLORS.wall}
      />

      <FrontFace />
      <LeftFace />
      <BackFace />
      <RightFace />
    </animated.group>
  );
}
