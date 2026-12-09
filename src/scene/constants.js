// 楼的尺寸和颜色：所有组件共用
export const W = 2.4; // 宽（正面、背面）
export const H = 3.5; // 高
export const D = 1.8; // 深（左面、右面）

export const COLORS = {
  wall: 0xbcab95,      // 墙：米色
  pane: 0xc9d0d3,      // 窗玻璃：浅米色
  white: 0xfbfaf6,    // 白色窗框
  blue: 0xa3d6ef,      // 浅蓝窗框（照片里的天蓝）
  yellow: 0xe6dc8a,    // 浅黄窗框
  olive: 0x4a5230,     // 橄榄绿遮阳棚
  red: 0xd9472b,       // 红色遮阳棚 / 红窗框
  awningBlue: 0x25b0dc,// 蓝色遮阳棚（照片里偏青的亮蓝）
  brown: 0x4f3b2f,     // 深棕遮阳棚
  grey: 0x8a8987,      // 灰色窗框 / 灰色遮阳棚
  teal: 0x38b2d6,      // 右侧面那扇亮青蓝的窗框
  festive: 0xd8281c,   // 鞭炮的红
  doorway: 0x2b2622,   // 门洞里面的深色
  pine: 0x1f3a2c,      // 红窗里那棵树
  balcony: 0x8ec5d2,   // 浅蓝小阳台
};

export const WINDOW_LIGHT = 0xffbe6b; // 夜里窗户透出来的暖光
export const AWNING_TILT = -0.4;      // 遮阳棚下边缘往外翘的角度
export const STAIR = {
  x: 0.03,               // 在正面的横向位置
  ys: [2.55, 1.86, 1.19], // 三块花砖的高度
  size: 0.32,            // 花砖边长
  depth: 0.2,           // 往里凹多深
};