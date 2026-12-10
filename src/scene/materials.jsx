import * as THREE from 'three';
import { useContext, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { NightContext } from './NightContext';
import { SequenceContext } from './SequenceContext';
import { LED_COLORS } from './sequence';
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
export function Glass({ led }) {
  const isNight = useContext(NightContext);
  const sequence = useContext(SequenceContext);
  const material = useRef();

  // 每块玻璃自己记住：晚上亮不亮、亮多少、晚多久才亮（只在第一次随机一次）
  const [lit] = useState(() => (Math.random() < 0.75 ? 0.6 + Math.random() * 0.7 : 0.02));
  const [delay] = useState(() => 0.4 + Math.random() * 1.2);

  // 记下 isNight 是什么时候变的，用来算"晚上一扇一扇亮"
  const clock = useRef(0);
  const nightSince = useRef(0);
  useEffect(() => {
    nightSince.current = clock.current;
  }, [isNight]);

  const warm = useRef(new THREE.Color(WINDOW_LIGHT));
  const ledColor = useRef(new THREE.Color());

  useFrame((_, delta) => {
    clock.current += delta;
    const m = material.current;
    let color = warm.current;
    let intensity = 0;
    let speed = 6;

    if (sequence.playing) {
      // 正在播放：只有接了 LED 的玻璃会亮，颜色和亮度听时间轴的
      const name = led ? sequence.leds[led] : null;
      if (name) {
        color = ledColor.current.set(LED_COLORS[name].color);
        intensity = LED_COLORS[name].intensity;
      }
      speed = 14; // LED 亮灭快一点
    } else if (isNight && clock.current - nightSince.current >= delay) {
      // 平时的夜晚：随机亮一部分窗户
      intensity = lit;
    }

    // 慢慢变过去，不要一下跳
    m.emissive.lerp(color, 1 - Math.exp(-speed * delta));
    m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, intensity, speed, delta);
  });

  return (
    <meshPhysicalMaterial
      ref={material}
      color={COLORS.pane}
      emissive={WINDOW_LIGHT}
      emissiveIntensity={0}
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
