import * as THREE from 'three';
import { useContext, useState } from 'react';
import { useSpring, animated } from '@react-spring/three';
import { NightContext } from './NightContext';
import { COLORS, WINDOW_LIGHT } from './constants';

// ==================== 毛毡 ====================
// 用 canvas 画一张随机噪点图，当作凹凸贴图，模拟毛毡的粗糙表面（全楼共用一张）
const makeNoiseTexture = () => {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const v = Math.random() * 255;
    image.data[i] = v;
    image.data[i + 1] = v;
    image.data[i + 2] = v;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
};
const noiseTexture = makeNoiseTexture();

const FELT = {
  roughness: 1,
  bumpMap: noiseTexture,
  bumpScale: 3,
  sheen: 0.6,
  sheenRoughness: 0.8,
  sheenColor: '#fff3e0',
};

// 窗户纸：像糯米纸，比毛毡光滑一点，有一层很淡的冷白光泽
const PAPER = {
  roughness: 0.6,
  sheen: 0.4,
  sheenRoughness: 0.5,
  sheenColor: '#ffffff',
};

// 原来的 felt(color) → 现在是一个材质组件 <Felt color={...} />
export function Felt({ color, ...props }) {
  return <meshPhysicalMaterial color={color} {...FELT} {...props} />;
}

// ==================== 玻璃（夜里会亮） ====================
// 每块玻璃自己记住"晚上亮不亮、亮多少"（useState 只在第一次随机一次）
// isNight 变了，useSpring 让亮度慢慢变过去
export function Glass() {
  const isNight = useContext(NightContext);
  const [lit] = useState(() => (Math.random() < 0.75 ? 0.6 + Math.random() * 0.7 : 0.02));

  const { glow } = useSpring({
    glow: isNight ? lit : 0,
    delay: isNight ? 400 + Math.random() * 1200 : 0, // 晚上一扇一扇亮，早上一起关
    config: { duration: 600 },
  });

  return (
    <animated.meshPhysicalMaterial
      color={COLORS.pane}
      emissive={WINDOW_LIGHT}
      emissiveIntensity={glow}
      {...PAPER}
    />
  );
}

// ==================== 金属 ====================
// 防盗窗、晾衣绳、铁丝共用同一个材质
export const metal = new THREE.MeshStandardMaterial({
  color: 0xd0d0d0,
  metalness: 1,
  roughness: 0.25,
});
