import { useEffect, useRef, useState } from 'react';
import { useSpring, animated, easings } from '@react-spring/three';
import { Felt } from './materials';
import { D } from './constants';

// 门口的小人：就是实物里那个带磁铁的小人
// 点它 → 走进门洞 → 一到门口就消失，同时"触发霍尔传感器"（onArrive）→ 开始播放
// 播放结束后，小人直接重新出现在原来的位置
const START = [0.75, 0, D / 2 + 0.45]; // 站在楼前面、门的右边
const DOOR = [0.06, 0, D / 2 - 0.14];  // 门洞里面

export default function Figure({ playing, onPress, onArrive }) {
  const [walking, setWalking] = useState(false); // 正在往门口走
  const [gone, setGone] = useState(false);       // 已经进门、消失了
  const [hovered, setHovered] = useState(false);

  // 用 api 手动控制：走进去要动画，回到起点不要动画（直接出现）
  const [{ position }, api] = useSpring(() => ({ position: START }));

  const handleClick = (e) => {
    e.stopPropagation();
    if (walking || gone || playing) return;
    onPress(); // 先在点击的这一刻"解锁"声音（浏览器要求声音必须由点击触发）
    setWalking(true);
    api.start({
      position: DOOR,
      config: { duration: 1600, easing: easings.easeInOutSine },
      onRest: ({ finished }) => {
        if (!finished) return;
        setWalking(false);
        setGone(true); // 一到门口就消失
        onArrive();    // = 霍尔传感器触发
      },
    });
  };

  // 播放结束：小人直接回到起点，重新出现
  // 要先确认"真的开始播放过"，再等它结束；
  // 不然小人刚消失、playing 还没来得及变成 true，就会被误以为已经播完了
  const startedPlaying = useRef(false);
  useEffect(() => {
    if (gone && playing) startedPlaying.current = true;
    if (gone && !playing && startedPlaying.current) {
      startedPlaying.current = false;
      api.set({ position: START });
      setGone(false);
    }
  }, [playing, gone, api]);

  return (
    <animated.group
      position={position}
      visible={!gone}
      onClick={handleClick}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      scale={hovered && !walking ? 1.1 : 1}
    >
      {/* 身体 */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 0.2, 16]} />
        <Felt color={0xd9472b} />
      </mesh>
      {/* 头 */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <sphereGeometry args={[0.05, 20, 16]} />
        <Felt color={0xf2d6b8} />
      </mesh>
    </animated.group>
  );
}
