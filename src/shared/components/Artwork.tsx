import React from "react";
import icons from "@src/assets/arcade/icons.png";
import animals from "@src/assets/arcade/animals.png";
import type { GameId } from "../games";

// 原图为 1254px 正方形。各图案边距不同，按实际轮廓取正方形视口，避免相邻图案露边。
const iconFrames = {
  minesweeper: [4, 4, 414],
  points24: [418, 8, 418],
  sokoban: [862, 55, 340],
  gobang: [6, 426, 424],
  "chinese-chess": [427, 438, 380],
  "animal-chess": [815, 417, 437],
  fish: [8, 839, 414],
  wall: [450, 870, 354],
  target: [852, 863, 372],
} as const;

const animalFrames = {
  象: [6, 1, 425],
  狮: [432, 8, 398],
  虎: [839, 18, 397],
  豹: [23, 436, 393],
  狼: [432, 426, 390],
  狗: [822, 418, 428],
  猫: [13, 851, 396],
  鼠: [409, 833, 424],
  穴: [834, 834, 417],
} as const;

const frames = { ...iconFrames, ...animalFrames };

export function Sprite({ name, size }: { name: keyof typeof frames; size: number }) {
  const [x, y, width] = frames[name];
  const scale = size / width;
  return (
    <span
      className="sprite"
      aria-hidden="true"
      style={{
        display: "block",
        width: size,
        height: size,
        backgroundImage: `url(${name in animalFrames ? animals : icons})`,
        backgroundSize: 1254 * scale,
        backgroundPosition: `${-x * scale}px ${-y * scale}px`,
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}

export function GameArt({ id, size = 118 }: { id: GameId; size?: number }) {
  return <Sprite name={id} size={size} />;
}
