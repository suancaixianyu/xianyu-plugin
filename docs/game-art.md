# 游戏厅卡片素材

所有图片从本地加载。JSXP 按实时状态排版，每次只渲染当前要显示的格子、头像、牌面和文字。素材包放在 `src/assets/arcade/`。

- `icons.png` 是本项目生成的 2D 图集，依次为水雷、扑克牌、木箱、五子棋、象棋、狮子、咸鱼、石墙和目标点。
- `animals.png` 是同风格的斗兽棋图集，包含八种动物和兽穴。红蓝色框、中文棋名、坐标和上一步提示由棋局状态决定。
- 上述两张图集均为 1254 × 1254 透明 PNG。`src/shared/components/Artwork.tsx` 使用原图像素坐标选取图案，参数为左边距、上边距、边长。更换素材时应核对相邻图案边缘。
- `banners.png` 是 887 × 1774 的帮助横幅图集，按大厅、扫雷、24 点、推箱子、五子棋、中国象棋、斗兽棋的顺序排列。标题与玩法标签由 `HelpBanner.tsx` 叠加。对局状态仍使用独立的紧凑横幅。
- `stone-black.svg`、`stone-white.svg` 为本项目绘制的五子棋棋子。最后一手标记由棋盘单独绘制。
- 中国象棋使用 `xiangqi.png` 上方的小马将军作为独立帮助横幅，下方的江景用于楚河汉界。网格、坐标、棋子与上一步标记由同一套 SVG 坐标渲染，红方视角同时翻转行列。旧版木纹素材保留在 `src/assets/chinese-chess/`。

## 第三方素材

`fluent/` 下的四种扑克牌花色和三角旗来自 [Microsoft Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji/tree/1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets)，采用 Flat 版 SVG，保留原图。上游路径为 `assets/{Heart suit,Club suit,Diamond suit,Spade suit,Triangular flag}/Flat/*_flat.svg`，本地文件名去掉了 `_flat`。

版权归 Microsoft Corporation 所有。MIT 许可全文见 [LICENSE.txt](../src/assets/arcade/fluent/LICENSE.txt)。构建后随素材分发 `lib/assets/Fluent-Emoji-LICENSE.txt`。
