import { Canvas } from '@react-three/fiber';
import ApartmentBuilding from '../../scene/ApartmentBuilding';
import Lights from '../../scene/Lights';
import { NightContext } from '../../scene/NightContext';
import { H } from '../../scene/constants';
import styles from './index.module.css';

// 3D 楼。<Canvas> 一个标签就包办了原来的 renderer、相机、动画循环和清理。
// 里面写的标签（<mesh>、<group>、灯光……）都是 Three.js 物体，不是 HTML。
export default function Building({ angle, isNight }) {
  return (
    <div className={styles.mount}>
      <Canvas
        flat // 不加色调映射，颜色和原来一样
        shadows="percentage" // 打开阴影（PCFShadowMap）
        camera={{ position: [0, H / 2, 7.5], rotation: [0, 0, 0], fov: 50, near: 1, far: 100 }}
      >
        <NightContext.Provider value={isNight}>
          <Lights isNight={isNight} />
          <ApartmentBuilding angle={angle} />
        </NightContext.Provider>
      </Canvas>
    </div>
  );
}