import { createContext } from 'react';

// 正在播放的灯光状态：每一帧都会更新，所以放在一个普通对象里，
// 每块玻璃在自己的 useFrame 里读它（不用触发 React 重新渲染）
//   playing：是不是正在播放
//   leds：每个 LED 现在的颜色（null = 灭）
export const SequenceContext = createContext({ playing: false, leds: [] });
