import { createContext } from 'react';

// 窗户藏在 Building → 面 → 窗户 好几层里面。
// 用 Context 可以直接把 isNight 送到每一块玻璃，不用一层一层地传 props。
export const NightContext = createContext(false);
