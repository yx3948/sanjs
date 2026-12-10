// 灯光 + 声音的时间轴：照着实物装置的 Arduino 代码（updateSeq1）搬过来的
// 实物里：小人靠近门洞 → 霍尔传感器触发 → 播放 0001.mp3，同时按时间点亮灭 LED
//
// LED 编号和 Arduino 里一样（LED1 ~ LED7），对应楼上的位置：
//   LED1  正面左下角的白窗
//   LED2  正面右边第二个蓝窗
//   LED3  楼梯间最下面那块花砖
//   LED4  楼梯间中间那块花砖
//   LED5  楼梯间最上面那块花砖
//   LED6  正面左上角的白窗
//   LED7  这一段里没用到

export const SEQ1_LENGTH = 48; // 秒，和 Arduino 里 t >= 48000 一样

// LED 颜色 → 发光颜色和亮度（共阳 RGB 灯：R+G = 暖黄，R+G+B = 白）
export const LED_COLORS = {
  warm: { color: '#ffb347', intensity: 1.3 },
  white: { color: '#ffffff', intensity: 1.1 },
  red: { color: '#ff2a1a', intensity: 1.4 },
  green: { color: '#3dff6a', intensity: 1.2 },
  blue: { color: '#3d7dff', intensity: 1.4 },
};

// 给一个时间 t（秒），返回每个 LED 现在是什么颜色（null = 灭）
// leds[1] 就是 LED1，leds[0] 不用
export function seq1At(t) {
  const leds = Array(8).fill(null);

  // 0:00 起：LED1、LED2 暖黄，一直亮到结束
  leds[1] = 'warm';
  leds[2] = 'warm';

  // 爬楼梯：楼梯间的灯一层一层往上亮
  if (t >= 9 && t < 24) leds[3] = 'white';  // 0:09 亮，0:24 灭
  if (t >= 20 && t < 35) leds[4] = 'white'; // 0:20 亮，0:35 灭
  if (t >= 30 && t < 45) leds[5] = 'white'; // 0:30 亮，0:45 灭

  // 0:44 到家：家里的灯亮
  if (t >= 44) leds[6] = 'warm';

  return leds;
}
