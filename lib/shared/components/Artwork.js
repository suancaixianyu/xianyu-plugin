import _lvy_asset_2_default from "../../_virtual/_lvy-asset_2.js";
import _lvy_asset_1_default from "../../_virtual/_lvy-asset_1.js";
import React from "react";

// src/shared/components/Artwork.tsx
const iconFrames = {
	minesweeper: [
		4,
		4,
		414
	],
	points24: [
		418,
		8,
		418
	],
	sokoban: [
		862,
		55,
		340
	],
	gobang: [
		6,
		426,
		424
	],
	"chinese-chess": [
		427,
		438,
		380
	],
	"animal-chess": [
		815,
		417,
		437
	],
	fish: [
		8,
		839,
		414
	],
	wall: [
		450,
		870,
		354
	],
	target: [
		852,
		863,
		372
	]
};
const animalFrames = {
	象: [
		6,
		1,
		425
	],
	狮: [
		432,
		8,
		398
	],
	虎: [
		839,
		18,
		397
	],
	豹: [
		23,
		436,
		393
	],
	狼: [
		432,
		426,
		390
	],
	狗: [
		822,
		418,
		428
	],
	猫: [
		13,
		851,
		396
	],
	鼠: [
		409,
		833,
		424
	],
	穴: [
		834,
		834,
		417
	]
};
const frames = {
	...iconFrames,
	...animalFrames
};
function Sprite({ name, size }) {
	const [x, y, width] = frames[name];
	const scale = size / width;
	return /* @__PURE__ */ React.createElement("span", {
		className: "sprite",
		"aria-hidden": "true",
		style: {
			display: "block",
			width: size,
			height: size,
			backgroundImage: `url(${name in animalFrames ? _lvy_asset_1_default : _lvy_asset_2_default})`,
			backgroundSize: 1254 * scale,
			backgroundPosition: `${-x * scale}px ${-y * scale}px`,
			backgroundRepeat: "no-repeat"
		}
	});
}
function GameArt({ id, size = 118 }) {
	return /* @__PURE__ */ React.createElement(Sprite, {
		name: id,
		size
	});
}

export { GameArt, Sprite };