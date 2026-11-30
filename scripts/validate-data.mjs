import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dataPath = path.join(root, 'src/data/tanks.json')
const imageDir = path.join(root, 'public/images/tanks')

const tanks = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))
const classes = new Set(['light', 'medium', 'heavy', 'super-heavy', 'mbt', 'tank-destroyer', 'amphibious', 'recon'])
const statuses = new Set(['service', 'prototype', 'canceled', 'precursor'])
const tiers = new Set(['A', 'B', 'C'])
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const errors = []
const seen = new Set()

const fail = (id, msg) => errors.push(`[${id}] ${msg}`)
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

tanks.forEach((t, i) => {
  const id = t.id || `#${i}`
  if (!idPattern.test(id)) fail(id, 'id 必须为 kebab-case')
  if (seen.has(id)) fail(id, 'id 重复')
  seen.add(id)

  if (!t.name) fail(id, '缺少 name')
  if (!t.country) fail(id, '缺少 country')
  if (!classes.has(t.class)) fail(id, `class 非法: ${t.class}`)
  if (!statuses.has(t.status)) fail(id, `status 非法: ${t.status}`)
  if (!tiers.has(t.tier)) fail(id, `tier 非法: ${t.tier}`)
  if (!isNum(t.year) || t.year < 1900 || t.year > 2026) fail(id, 'year 超出 1900-2026')
  if (!isNum(t.speed?.road) || t.speed.road < 0 || t.speed.road > 150) fail(id, 'speed.road 非法')
  if (!isNum(t.armor?.hullFront) || t.armor.hullFront <= 0) fail(id, 'armor.hullFront 非法')
  if (!isNum(t.armor?.hullSide) || t.armor.hullSide <= 0) fail(id, 'armor.hullSide 非法')
  if (!isNum(t.armor?.hullRear) || t.armor.hullRear <= 0) fail(id, 'armor.hullRear 非法')
  if (!isNum(t.armor?.turretFront) || t.armor.turretFront <= 0) fail(id, 'armor.turretFront 非法')
  if (!isNum(t.firepower?.caliberMm) || t.firepower.caliberMm <= 0) fail(id, 'firepower.caliberMm 非法')
  if (!isNum(t.mobility?.enginePowerHp) || t.mobility.enginePowerHp <= 0) fail(id, 'mobility.enginePowerHp 非法')
  if (!isNum(t.mobility?.weightT) || t.mobility.weightT <= 0) fail(id, 'mobility.weightT 非法')
  if (!isNum(t.crew?.count) || t.crew.count <= 0) fail(id, 'crew.count 非法')
  if (!Array.isArray(t.features) || t.features.length === 0) fail(id, 'features 至少一条')
  if (!t.image?.source || !t.image?.license) fail(id, 'image.source / license 必填')
  if (!Array.isArray(t.references) || t.references.length === 0) fail(id, 'references 至少一条')

  if (typeof t.image?.path === 'string' && t.image.path.startsWith('images/tanks/')) {
    const file = path.join(imageDir, path.basename(t.image.path))
    if (!fs.existsSync(file)) fail(id, `本地图片不存在: ${path.relative(root, file)}`)
  }
})

if (errors.length) {
  console.error(`数据校验失败，共 ${errors.length} 个问题：`)
  errors.forEach((e) => console.error(' - ' + e))
  process.exit(1)
}

console.log(`数据校验通过：${tanks.length} 辆坦克`)
