import * as THREE from 'three';
import { useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// bg：场景的背景色，要和页面背景（App.module.css 里的 --bg）一样
const DAY = { keyIntensity: 2.2, rimIntensity: 2, rimColor: '#ffa860', env: 0.5, bg: '#e6e6e6' };
const NIGHT = { keyIntensity: 0.12, rimIntensity: 0.9, rimColor: '#8fa8ff', env: 0.1, bg: '#17181c' }; // 夜里的轮廓光是冷一点的月光
export default function Lights({ isNight }) {
  // 原来的 setNight() 里一堆 gsap.to → 现在只要给目标值，react-spring 负责过渡
  const spring = useSpring({ ...(isNight ? NIGHT : DAY), config: { duration: 1200 } });

  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  // 环境贴图：Three.js 自带的"摄影棚"，不需要下载文件
  // （以后可以换成课上的 drei <Environment preset="sunset" />）
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment()).texture;
    pmrem.dispose();
    scene.environment = texture;
    return () => {
      scene.environment = null;
      texture.dispose();
    };
  }, [gl, scene]);

    // 背景不再透明：后期效果（Bloom）遇到透明背景会把背景也弄亮，所以直接画一个和页面一样的底色
  useEffect(() => {
    scene.background = new THREE.Color(DAY.bg);
    return () => {
      scene.background = null;
    };
  }, [scene]);

  // 环境光强度不是某个物体的 prop，所以每一帧手动把 spring 的当前值写进去
  useFrame(() => {
    scene.environmentIntensity = spring.env.get();
    scene.background?.set(spring.bg.get());
  });

  return (
    <>
      {/* 主光：暖色，正面 45° 往下，会投影 */}
      <animated.directionalLight
        position={[0, 10, 10]}
        color="#ffd6a8"
        intensity={spring.keyIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={5}
        shadow-camera-far={25}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
      />

      {/* 轮廓光：从后面打 */}
      <animated.directionalLight
        position={[-5, 3, -8]}
        color={spring.rimColor}
        intensity={spring.rimIntensity}
      />
    </>
  );
}
