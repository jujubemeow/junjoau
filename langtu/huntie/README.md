# 婚帖 · 说明

[打开婚帖](https://jujubemeow.github.io/junjoau/langtu/huntie/) ｜ [长图](changtu.jpg) ｜ [回到狼兔](../README.md)

![婚帖的两页：左边是首页，右边是请柬和信封](preview.jpg)

## 总的想法

Eric 和 Jojo 要结婚了。Eric 是川军，灰狼，打领结；Jojo 是小啾，白兔，戴花环和头纱。

白的水彩纸，线条像手刺的纹身，有断有续，粗细不匀。整张纸只有三样东西上了颜色：狼、兔子、火漆章。

## 怎么看

1. 刚打开时纸是暗的，只看得见散开的星星，和一根没点着的蜡烛。
2. 点一下 Eric 名字里的星星，火星落下去，点着蜡烛，画就一针一针刺出来。
3. 往下滑，请柬从信封里抽出来，火漆章最后盖上。

不点也行，等十几秒它自己会亮。点过一次，下回打开就是亮的。

## 首页

| 画面 | 意思 |
| --- | --- |
| i 上面的星星 | Eric 的星星，火是从他这边来的 |
| j 是一根蜡烛 | Jojo 是蜡烛，烧不短，也不会灭 |
| 烛光 | 一天比一天照得远，到婚礼那天整张纸全亮 |
| 左上的星座 | 狼座 Lupus，为了排得下转了个方向 |
| 右上的星座 | 天兔座 Lepus |
| 左边的长草 | 狼尾草，长在狼这边 |
| 右边的毛球草 | 兔尾草，长在兔子那边 |
| E 上爬的小花 | 草丛里、请柬边上，开的都是同一种 |
| J 垂下来的线 | 一直连到第二页，末端系着戒指 |

狼和兔子会眨眼，有时狼先眨，兔子过一会儿也跟着眨。小啾身上别的地方不动，只有头纱在飘。

## 第二页

| 画面 | 意思 |
| --- | --- |
| 两枚戒指 | 系在线头上，其中一枚镶的是颗星星 |
| 从信封里抽出来的请柬 | 正文都在上面 |
| 火漆章上的两个爪印 | 大的带爪尖，是狼；小的圆一点，是兔子 |

请柬上写的是：

> The pleasure of your company is requested at the wedding of Eric and Jojo.
> Saturday, the twelfth of June, two thousand twenty-seven, at four in the afternoon.
> The Little Chapel on the Hill.
> Wear anything but white.

2027 年 6 月 12 日，星期六，下午四点，山上的小教堂。穿什么都行，就是别穿白的。

<details>
<summary>两个彩蛋（剧透，点开看）</summary>

- **点火漆章**：狼从左边走，兔子从右边跳，绕过花丛往上，在戒指两边碰面。脚印会留在纸上，下回打开还在。
- **婚礼那天**：2027 年 6 月 12 日零点以后再打开，狼座和天兔座最亮的两颗星会连上，以后一直连着。

</details>

<details>
<summary>想改的话</summary>

| 文件 | 管什么 |
| --- | --- |
| `index.html` | 页面、排版和动画，直接改就行 |
| `img/` | 所有的画，请柬上的字也是图 |
| `changtu.jpg` | 两页拼成的长图，单独的一张，改了网页它不会跟着变 |
| `preview.jpg` | 这份说明里的预览图 |

- 婚礼日期在 `index.html` 里搜 `const DAY`，管烛光和星座。
- 请柬上的日期是 `img/w2.webp`，地点是 `img/w3.webp`，要改得重新画。

</details>

## 画法

名字是一笔一笔画的，空心，端头圆。请柬上的小字用 [Life Savers](https://fonts.google.com/specimen/Life+Savers) 的字形，再过一遍同样的墨线。只有一种声音，是蜡烛点着的那一下。
