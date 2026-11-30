import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const imageDir = path.join(root, 'public/images/tanks')
const tanks = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tanks.json'), 'utf-8'))

const palette = ['#6f8258', '#8a6d3b', '#5c6b7a', '#7a5b4c', '#4b5d3a', '#9a7b3f']

const svg = (title, subtitle, color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <rect width="400" height="300" fill="#ebe6d8"/>
  <rect x="0" y="0" width="400" height="8" fill="${color}"/>
  <g fill="${color}" opacity="0.9">
    <rect x="70" y="180" width="260" height="38" rx="16"/>
    <rect x="88" y="190" width="224" height="18" rx="8" fill="#d8d2c0"/>
    <path d="M105 180 L120 130 L280 130 L310 180 Z"/>
    <rect x="160" y="105" width="90" height="32" rx="10"/>
    <rect x="240" y="114" width="115" height="9" rx="4"/>
    <circle cx="122" cy="199" r="13" fill="#d8d2c0" stroke="${color}" stroke-width="5"/>
    <circle cx="175" cy="199" r="13" fill="#d8d2c0" stroke="${color}" stroke-width="5"/>
    <circle cx="228" cy="199" r="13" fill="#d8d2c0" stroke="${color}" stroke-width="5"/>
    <circle cx="281" cy="199" r="13" fill="#d8d2c0" stroke="${color}" stroke-width="5"/>
  </g>
  <text x="200" y="258" text-anchor="middle" font-family="sans-serif" font-size="19" font-weight="bold" fill="#23271d">${title}</text>
  <text x="200" y="282" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#6b705f">${subtitle} · 示意插图</text>
</svg>
`

fs.mkdirSync(imageDir, { recursive: true })

tanks.forEach((t, i) => {
  const file = path.join(imageDir, `${t.id}.svg`)
  fs.writeFileSync(file, svg(t.name, String(t.year), palette[i % palette.length]), 'utf-8')
})

fs.writeFileSync(
  path.join(root, 'public/images/placeholder.svg'),
  svg('坦克图鉴', '图片加载失败', '#a8a293'),
  'utf-8',
)

fs.writeFileSync(
  path.join(root, 'public/images/favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#4b5d3a"/><path d="M10 40h44v8H10zM18 40l4-12h20l4 12zM28 25h14v5H28zM40 28h14v3H40z" fill="#ebe6d8"/></svg>
`,
  'utf-8',
)

console.log(`已生成 ${tanks.length} 张占位插图 + placeholder.svg + favicon.svg`)
