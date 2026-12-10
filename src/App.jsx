import { useEffect, useRef, useState } from 'react';
import Building from './components/Building';
import { SEQ1_LENGTH } from './scene/sequence';
import seq1Audio from './assets/seq1.mp3';
import FaceCard from './components/FaceCard';
import ArrowButton from './components/ArrowButton';
import LightSwitch from './components/LightSwitch';
import styles from './App.module.css';

// 四个面和它们对应的角度
// 楼转 +90° 时，左面会转到正前方，所以 Left = 90
const FACES = [
  { name: 'Front', angle: 0 },
  { name: 'Left', angle: 90 },
  { name: 'Back', angle: 180 },
  { name: 'Right', angle: 270 },
];

// 把任意角度换算到 0~359，比如 -90 → 270，450 → 90
const normalize = (degrees) => ((degrees % 360) + 360) % 360;

export default function App() {
  // angle 不限制在 0~359：一直按 ← 会变成 90、180、270、360、450……
  // 这样楼永远朝你按的方向转，不会在 359° → 0° 时突然倒转一整圈
  const [angle, setAngle] = useState(0);
  const [isNight, setIsNight] = useState(false);

  // 灯光 + 声音 sequence
  const [playing, setPlaying] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const audioRef = useRef(null);

  const current = normalize(angle);
  const activeFace = FACES.find((face) => face.angle === current);

  // ← 看左边那一面，→ 看右边那一面
  // 用函数式更新 (a) => a + 90，连按很快也不会丢步
  const turnLeft = () => setAngle((a) => a + 90);
  const turnRight = () => setAngle((a) => a - 90);

  // 点卡片：走最近的那条路转过去（比如从 Front 去 Right，往回转 90°，不是往前转 270°）
  const goTo = (target) => {
    let delta = normalize(target - current);
    if (delta > 180) delta -= 360;
    setAngle(angle + delta);
  };

  // 点小人的那一刻：先准备好声音
  // （浏览器只允许"点击时"开始放声音，小人走到门口已经是 1.6 秒后了，所以先在点击时解锁）
  const prepareSound = () => {
    if (!audioRef.current) audioRef.current = new Audio(seq1Audio);
    const audio = audioRef.current;
    audio.muted = true;
    audio.play().then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
    }).catch(() => {});
  };

  // 小人走到门口 = 霍尔传感器触发：转到正面，放声音，开始计时
  const startSequence = () => {
    goTo(0);
    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
    setStartedAt(performance.now());
    setPlaying(true);
  };

  // 48 秒后结束（和 Arduino 里 t >= 48000 时 resetAllState() 一样）
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setPlaying(false), SEQ1_LENGTH * 1000);
    return () => clearTimeout(id);
  }, [playing]);

  // 键盘的左右方向键也能转。监听的是 window，所以要在 cleanup 里移除
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') setAngle((a) => a + 90);
      if (e.key === 'ArrowRight') setAngle((a) => a - 90);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className={`${styles.app} ${isNight || playing ? styles.night : ''}`}>
      {/* 顶部一条细栏：四个面的按钮 + 数字 + 白天/夜晚 */}
      <header className={styles.topbar}>
        <nav className={styles.cards}>
          {FACES.map((face) => (
            <FaceCard
              key={face.name}
              name={face.name}
              active={face.angle === current}
              onClick={() => goTo(face.angle)}
            />
          ))}
        </nav>

        <LightSwitch isNight={isNight} onToggle={() => setIsNight((n) => !n)} />
      </header>

      {/* 下面整块都给楼 */}
      <main className={styles.stage}>
        <Building
          angle={angle}
          isNight={isNight}
          playing={playing}
          startedAt={startedAt}
          onFigurePress={prepareSound}
          onFigureArrive={startSequence}
        />

        <div className={styles.arrows}>
          <ArrowButton direction="left" onClick={turnLeft} />
          <span className={styles.faceName}>{activeFace?.name}</span>
          <ArrowButton direction="right" onClick={turnRight} />
        </div>
      </main>
    </div>
  );
}
