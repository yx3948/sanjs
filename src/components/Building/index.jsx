import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import ApartmentBuilding from '../../scene/ApartmentBuilding';
import Lights from '../../scene/Lights';
import { NightContext } from '../../scene/NightContext';
import { SequenceContext } from '../../scene/SequenceContext';
import { seq1At } from '../../scene/sequence';
import { H } from '../../scene/constants';
import styles from './index.module.css';

// 每一帧算一次"现在每个 LED 是什么颜色"，写进共享的 sequence 对象里
// （就像 Arduino 的 loop() 里每次都跑一遍 updateSeq1()）
function SequenceDriver({ playing, startedAt, sequence }) {
  useFrame(() => {
    sequence.playing = playing;
    if (playing) {
      const t = (performance.now() - startedAt) / 1000; // 和 millis() - seqStartTime 一样，换成秒
      sequence.leds = seq1At(t);
    }
  });
  return null;
}

// 3D 楼。<Canvas> 一个标签就包办了原来的 renderer、相机、动画循环和清理。
// 里面写的标签（<mesh>、<group>、灯光……）都是 Three.js 物体，不是 HTML。
export default function Building({ angle, isNight, playing, startedAt, onFigurePress, onFigureArrive }) {
  const sequence = useRef({ playing: false, leds: [] }).current;
  const night = isNight || playing; // 播放的时候自动变成夜晚，灯光才看得清

  return (
    <div className={styles.mount}>
      <Canvas
        flat // 不加色调映射，颜色和原来一样
        shadows="percentage" // 打开阴影（PCFShadowMap）
        camera={{ position: [0, H / 2, 7.5], rotation: [0, 0, 0], fov: 50, near: 1, far: 100 }}
      >
        <SequenceDriver playing={playing} startedAt={startedAt} sequence={sequence} />
        <SequenceContext.Provider value={sequence}>
          <NightContext.Provider value={night}>
            <Lights isNight={night} />
            <ApartmentBuilding
              angle={angle}
              playing={playing}
              onFigurePress={onFigurePress}
              onFigureArrive={onFigureArrive}
            />
          </NightContext.Provider>
        </SequenceContext.Provider>

        {/* 后期效果：像给照片加滤镜，按顺序作用在每一帧上 */}
        <EffectComposer>
          {/* 只有比 luminanceThreshold 更亮的地方会发光：晚上就是亮着的窗户。
              白天主光很亮，白色窗框也会超过门槛，所以白天把强度设成 0（等于关掉） */}
          <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.1} intensity={night ? 1.2 : 0} radius={0.55} mipmapBlur />
          {/* 一层很淡的颗粒，像毛毡 / 胶片的质感 */}
          <Noise opacity={0.25} blendFunction={BlendFunction.OVERLAY} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
