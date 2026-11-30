# 坦克图鉴 · Tank Atlas

一个静态 Web 图鉴，收录一战至今的坦克，提供插图、速度/装甲/火力评分、特点说明、筛选、时间线、多车对比，以及红蓝双方坦克对战模拟器。

- **GitHub 仓库**：https://github.com/maxco1919/Tank-Atlas
- **在线体验**：https://tank-atlas-26866.app.workbuddy.host/?sharecode=L7V6EKDR4K
- **安卓安装包**：[release/坦克图鉴.apk](release/%E5%9D%A6%E5%85%8B%E5%9B%BE%E9%89%B4.apk)（可直接下载到手机安装）

## 快速开始

```bash
npm install
npm run dev          # 开发服务器
npm run validate:data # 校验坦克数据
npm test             # 运行评分与战斗算法单元测试
npm run build        # 构建 dist/
npm run preview      # 预览构建产物
npm start            # 按 $PORT 启动预览（用于线上部署）
```

## 目录说明

- `src/types/tank.ts`：坦克数据结构。
- `src/data/tanks.json`：主数据，当前内置 50 辆坦克。
- `src/data/tanks.template.json`：新增坦克时的字段模板。
- `src/data/countries.json`：国家代码映射。
- `src/utils/scoring.ts`：速度/装甲/火力归一化评分。
- `src/utils/battle.ts`：地形修正、回合制战斗模拟与胜负判定。
- `src/components/`：全部 UI 组件（含 `BattleView`、`TankSelector`、`BattleScene`、`BattleResult`）。
- `src/styles/battle.css`：对战模块样式与动画。
- `public/images/tanks/`：最终使用的本地 WebP 插图（50 张）。
- `public/sw.js`、`public/manifest.json`、`public/icons/`：PWA 离线缓存与安装配置。
- `android/`：WebView 版 APK 外壳与免 Gradle 构建脚本。
- `release/坦克图鉴.apk`：已签名的安卓安装包。
- `scripts/validate-data.mjs`：数据完整性校验。
- `scripts/apply-generated-images.py`：把生成图转换为 WebP 并同步数据中的图片说明。
- `scripts/expand-data.mjs`：从 15 辆扩展到 50 辆的数据生成脚本。
- `scripts/generate-webp-placeholders.py`、`scripts/generate-placeholders.mjs`：早期占位图生成脚本（现仅作备份）。

> `node_modules/`、`dist/`、`.tmp/`、`source-images/`（AI 原始 PNG，约 48 MB）、`android/build/`、`android/assets/www/`、`android/debug.keystore` 已在 `.gitignore` 中排除，不纳入版本库。

## 添加一辆坦克

1. 复制 `src/data/tanks.template.json` 的对象到 `src/data/tanks.json` 数组。
2. 填写 `id`（kebab-case）、名称、国家、年份、类型、状态、等级和各参数。
3. 在 `public/images/tanks/` 放置同名的 `.webp` 图片，并同步 `image.path`。
4. 填写 `image.source`、`image.license` 与至少一条 `references`。
5. 运行 `npm run validate:data` 和 `npm run build`。

> 当前 50 张插图均为 **AI 生成的写实示意图**，不是真实历史照片。生成时参考了各型号的公开资料与识别特征；数据中 `image.license` 已标注为“AI 生成图（非真实历史照片）”，`image.source` 指向对应型号的百科页面供进一步查证。若需要真实照片，请替换为 Wikimedia Commons 等自由许可图片并更新署名。

## 评分说明

- 速度：公路极速 5—75 km/h 线性映射到 0—100。
- 装甲：车体正面装甲 5—800 mm 对数映射。
- 火力：穿深 55% + 口径 25% + 射速 20%。

评分仅用于相对比较，不含复合装甲、爆炸反应装甲和弹药类型差异；界面始终并列显示原始参数。

## 对战规则

- 红蓝双方各选 **1—5 辆**坦克，数量必须相同；型号不限，可重复选择。
- 可选战场：森林 🌲、山地 ⛰️、河谷 🏞️、草原 🌾、沙漠 🏜️。每种地形对火力/防护/机动有不同修正，轻坦、重坦、两栖车还会获得额外加成或惩罚。
- 每辆车初始 100 血；回合内双方轮流开火，命中率受机动差、攻防差影响，伤害由攻击力与目标防御决定。
- 最多 12 回合；存活车辆多者胜，同数则比剩余总血量。
- 同一编队 + 同一战场会得到相同结果，方便反复比较不同阵容。

## 安卓手机安装

### 方式一：直接装 APK

`release/坦克图鉴.apk`（重新构建后为 `dist/坦克图鉴.apk`）是已签名的安装包，传到安卓手机点击安装即可（需允许安装未知来源应用）。APK 内已内置全部网页和 50 张图片，断网可用。

重新打包：

```bash
cd android
bash build-apk.sh
```

脚本会先跑 `npm run build`，再用 aapt2 → javac → d8 → zipalign → apksigner 生成 APK，不需要 Gradle。工具链默认复用 `D:\Workbuddy\2026-11-29-02-03-26\.tools`，也可通过 `TANKATLAS_TOOLS` 指定。

> 签名证书 `android/debug.keystore` 是首次构建自动生成的本地证书，不入库。换电脑重新打包后证书会变，覆盖安装前需要先卸载旧版。

### 方式二：PWA 安装

这是一个 PWA（渐进式网页应用），不需要 Android SDK 或打包 APK：

1. 手机用 **Chrome** 打开公开链接。
2. 点页面顶部的「📲 安装」按钮；如果没看到按钮，点浏览器菜单 →「添加到主屏幕 / 安装应用」。
3. 桌面会出现「坦克图鉴」图标，点开后全屏运行，首次打开过的内容可离线查看。

图标源文件由 `scripts/generate-pwa-icons.py` 生成，离线缓存逻辑在 `public/sw.js`。

## 部署

`npm run build` 生成的 `dist/` 为纯静态站点，可部署到 Netlify、Vercel、GitHub Pages 或任意静态服务器。若部署到 GitHub Pages 子路径，请在 `vite.config.ts` 中设置 `base: '/仓库名/'`。
