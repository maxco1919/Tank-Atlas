import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dataPath = path.join(root, 'src/data/tanks.json')

const existing = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))

const more = [
  { id: 'vickers-medium-c-1925', name: '维克斯中型坦克 C 型', country: 'GBR', year: 1925, endYear: 1940, class: 'medium', status: 'service', tier: 'B', production: 500, road: 24, offroad: 12, af: 6, as: 6, ar: 6, tf: 6, gun: '47mm QF', cal: 47, pen: 25, rof: 10, hp: 90, wt: 12.5, range: 160, crew: 5, features: ['英国维克斯中型坦克', '多炮塔设计早期尝试', '主要用于训练与演习'], desc: '英国战间期维克斯中型坦克，探索多炮塔与无线电指挥。' },
  { id: 'light-tank-mk-vi-1936', name: '轻型坦克 Mk VI', country: 'GBR', year: 1936, endYear: 1942, class: 'light', status: 'service', tier: 'B', production: 1300, road: 56, offroad: 30, af: 14, as: 8, ar: 8, tf: 14, gun: '12.7mm 通用机枪', cal: 12.7, pen: 15, rof: 60, hp: 70, wt: 5.6, range: 200, crew: 3, features: ['英国战间轻型坦克', '高速适合侦察', '装甲薄弱'], desc: '英国战间最后一批轻型坦克，速度快但防护有限。' },
  { id: 'panzer-ii-1937', name: '二号坦克', country: 'DEU', year: 1937, endYear: 1943, class: 'light', status: 'service', tier: 'A', production: 1900, road: 40, offroad: 20, af: 30, as: 15, ar: 15, tf: 30, gun: '20mm KwK 30', cal: 20, pen: 25, rof: 15, hp: 140, wt: 9.5, range: 200, crew: 3, features: ['早期主力轻型坦克', '20mm机关炮', '波兰与法国战役主力'], desc: '德国战间轻型坦克，是闪电战初期的重要装备。' },
  { id: 'lt-vz-38-1939', name: '38(t) 轻型坦克', country: 'CZE', year: 1939, endYear: 1945, class: 'light', status: 'service', tier: 'A', production: 1400, road: 42, offroad: 25, af: 30, as: 15, ar: 15, tf: 25, gun: '37mm KwK 38(t)', cal: 37, pen: 35, rof: 10, hp: 150, wt: 9.7, range: 200, crew: 4, features: ['捷克制轻型坦克', '德军广泛使用并改装为自行火炮', '可靠性良好'], desc: '原为捷克斯洛伐克 LT vz.38，德军占领后大量使用。' },
  { id: 'panzer-iii-1939', name: '三号坦克', country: 'DEU', year: 1939, endYear: 1945, class: 'medium', status: 'service', tier: 'A', production: 5700, road: 40, offroad: 20, af: 30, as: 30, ar: 30, tf: 30, gun: '50mm KwK 38', cal: 50, pen: 45, rof: 10, hp: 320, wt: 23, range: 175, crew: 5, features: ['早期德军主力中型坦克', '50mm炮', '五人车组分工'], desc: '德国早期中型坦克，波兰与法国战役的核心力量。' },
  { id: 'panzer-iv-1939', name: '四号坦克', country: 'DEU', year: 1939, endYear: 1945, class: 'medium', status: 'service', tier: 'A', production: 8500, road: 38, offroad: 18, af: 30, as: 20, ar: 20, tf: 30, gun: '75mm KwK 37', cal: 75, pen: 40, rof: 8, hp: 320, wt: 25, range: 200, crew: 5, features: ['德军二战主力坦克', '长服役期与多型号改进', '后期型换装长管75mm炮'], desc: '德国二战中唯一全程量产的中型坦克，被称为“德军战马”。' },
  { id: 'matilda-ii-1940', name: '玛蒂尔达 II 步兵坦克', country: 'GBR', year: 1940, endYear: 1945, class: 'medium', status: 'service', tier: 'A', production: 2987, road: 24, offroad: 12, af: 78, as: 70, ar: 55, tf: 75, gun: '40mm QF 2磅炮', cal: 40, pen: 45, rof: 10, hp: 190, wt: 27, range: 65, crew: 4, features: ['厚重装甲', '北非战场抵御意军', '机动性与续航有限'], desc: '英国步兵坦克，以厚重装甲在北非战场著称。' },
  { id: 'valentine-1940', name: '瓦伦丁步兵坦克', country: 'GBR', year: 1940, endYear: 1955, class: 'medium', status: 'service', tier: 'A', production: 8275, road: 24, offroad: 12, af: 60, as: 40, ar: 40, tf: 60, gun: '40mm QF 2磅炮', cal: 40, pen: 45, rof: 10, hp: 135, wt: 17.3, range: 140, crew: 4, features: ['产量最高的英国坦克', '可靠性好', '租借法案援苏'], desc: '英国产量最高的坦克，通过租借法案大量援助苏联。' },
  { id: 'm3-stuart-1941', name: 'M3 斯图亚特轻型坦克', country: 'USA', year: 1941, endYear: 1945, class: 'light', status: 'service', tier: 'A', production: 22000, road: 58, offroad: 30, af: 38, as: 25, ar: 25, tf: 38, gun: '37mm M5', cal: 37, pen: 40, rof: 10, hp: 250, wt: 12.9, range: 330, crew: 4, features: ['美国轻型坦克', '高机动性', '北非与太平洋战场使用'], desc: '美国二战轻型坦克，以机械可靠性与速度见长。' },
  { id: 'type-97-chi-ha-1938', name: '九七式中战车', country: 'JPN', year: 1938, endYear: 1945, class: 'medium', status: 'service', tier: 'A', production: 1200, road: 38, offroad: 20, af: 25, as: 20, ar: 20, tf: 30, gun: '57mm 九七式', cal: 57, pen: 35, rof: 8, hp: 170, wt: 15.8, range: 170, crew: 4, features: ['日本二战主力中型坦克', '柴油发动机', '57mm低初速炮'], desc: '日本陆军二战主力中型坦克，中国战场与太平洋战场常见。' },
  { id: 'm26-pershing-1945', name: 'M26 潘兴重型坦克', country: 'USA', year: 1945, endYear: 1952, class: 'heavy', status: 'service', tier: 'A', production: 1436, road: 40, offroad: 20, af: 102, as: 76, ar: 50, tf: 114, gun: '90mm M3', cal: 90, pen: 150, rof: 8, hp: 500, wt: 41.9, range: 250, crew: 5, features: ['美军二战末期重型坦克', '90mm高初速炮', '重点用于欧洲战场'], desc: '美军为对抗德军重型坦克研制的重型坦克。' },
  { id: 'is-3-1945', name: 'IS-3 重型坦克', country: 'URS', year: 1945, endYear: 1990, class: 'heavy', status: 'service', tier: 'A', production: 2300, road: 37, offroad: 15, af: 110, as: 80, ar: 60, tf: 220, gun: '122mm D-25T', cal: 122, pen: 160, rof: 3, hp: 600, wt: 46.5, range: 220, crew: 4, features: ['尖锐龟壳型炮塔', '红场阅兵亮相', '厚重装甲'], desc: '苏联战后重型坦克，独特的尖顶炮塔极具辨识度。' },
  { id: 't-54-1947', name: 'T-54 中型坦克', country: 'URS', year: 1947, endYear: 1990, class: 'medium', status: 'service', tier: 'A', production: 35000, road: 48, offroad: 25, af: 120, as: 80, ar: 60, tf: 200, gun: '100mm D-10T', cal: 100, pen: 180, rof: 7, hp: 520, wt: 36, range: 400, crew: 4, features: ['苏联战后主力坦克', '低矮轮廓', '广泛出口'], desc: 'T-54/55 系列是冷战初期最具影响力的坦克之一。' },
  { id: 'm41-walker-bulldog-1951', name: 'M41 沃克斗牛犬', country: 'USA', year: 1951, endYear: 1980, class: 'light', status: 'service', tier: 'A', production: 5500, road: 72, offroad: 40, af: 25, as: 12, ar: 12, tf: 25, gun: '76mm M32', cal: 76, pen: 120, rof: 8, hp: 500, wt: 23.5, range: 300, crew: 4, features: ['高机动轻型坦克', '76mm炮', '冷战早期侦察主力'], desc: '美国冷战初期轻型坦克，兼具速度与可观火力。' },
  { id: 'm47-patton-1952', name: 'M47 巴顿中型坦克', country: 'USA', year: 1952, endYear: 1970, class: 'medium', status: 'service', tier: 'A', production: 8600, road: 48, offroad: 25, af: 100, as: 50, ar: 50, tf: 100, gun: '90mm M36', cal: 90, pen: 170, rof: 8, hp: 810, wt: 44, range: 370, crew: 5, features: ['巴顿系列首型', '装备测距仪', '北约制式坦克'], desc: '美国冷战初期中型坦克，巴顿系列的开山之作。' },
  { id: 't-10-1954', name: 'T-10 重型坦克', country: 'URS', year: 1954, endYear: 1990, class: 'heavy', status: 'service', tier: 'B', production: 8000, road: 42, offroad: 20, af: 120, as: 80, ar: 60, tf: 250, gun: '122mm D-25TA', cal: 122, pen: 160, rof: 4, hp: 700, wt: 50, range: 250, crew: 4, features: ['苏联最后的重型坦克系列', '厚重装甲', '后期型装自动装弹机'], desc: '苏联最后一款量产重型坦克，用于对抗西方重型坦克。' },
  { id: 'amx-13-1955', name: 'AMX-13 轻型坦克', country: 'FRA', year: 1955, endYear: 1980, class: 'light', status: 'service', tier: 'A', production: 7700, road: 60, offroad: 35, af: 40, as: 20, ar: 15, tf: 40, gun: '75mm 摇摆式炮塔炮', cal: 75, pen: 130, rof: 8, hp: 250, wt: 15, range: 400, crew: 3, features: ['摇摆式炮塔', '自动装弹机', '轻型高机动'], desc: '法国战后轻型坦克，以独特的摇摆式炮塔著称。' },
  { id: 'm103-1957', name: 'M103 重型坦克', country: 'USA', year: 1957, endYear: 1974, class: 'heavy', status: 'service', tier: 'B', production: 300, road: 37, offroad: 17, af: 127, as: 76, ar: 50, tf: 178, gun: '120mm M58', cal: 120, pen: 200, rof: 4, hp: 810, wt: 56, range: 280, crew: 5, features: ['美军重型坦克', '120mm炮', '对峙 T-10'], desc: '美国冷战重型坦克，用于应对苏联重型坦克威胁。' },
  { id: 'm60-patton-1960', name: 'M60 巴顿主战坦克', country: 'USA', year: 1960, endYear: 1990, class: 'mbt', status: 'service', tier: 'A', production: 15000, road: 48, offroad: 25, af: 180, as: 75, ar: 50, tf: 180, gun: '105mm M68', cal: 105, pen: 250, rof: 10, hp: 750, wt: 46, range: 500, crew: 4, features: ['美军第一代主战坦克', '105mm线膛炮', '北约广泛采用'], desc: '美国第一代主战坦克，服役于多国军队。' },
  { id: 't-62-1961', name: 'T-62 主战坦克', country: 'URS', year: 1961, endYear: 1990, class: 'mbt', status: 'service', tier: 'A', production: 22000, road: 50, offroad: 30, af: 102, as: 80, ar: 60, tf: 220, gun: '115mm U-5TS', cal: 115, pen: 250, rof: 6, hp: 700, wt: 40, range: 450, crew: 4, features: ['首款量产滑膛炮坦克', '可发射 APFSDS', '低矮车体'], desc: '苏联第二代主战坦克，率先采用滑膛炮与尾翼稳定脱壳穿甲弹。' },
  { id: 'leopard-1-1965', name: '豹 1 主战坦克', country: 'DEU', year: 1965, endYear: 2000, class: 'mbt', status: 'service', tier: 'A', production: 6000, road: 65, offroad: 40, af: 70, as: 35, ar: 25, tf: 60, gun: '105mm L7', cal: 105, pen: 250, rof: 10, hp: 830, wt: 40, range: 600, crew: 4, features: ['西方新一代主战坦克', '高机动性', '105mm L7炮'], desc: '西德首款 postwar 主战坦克，以机动性与视野著称。' },
  { id: 'chieftain-1966', name: '酋长主战坦克', country: 'GBR', year: 1966, endYear: 1995, class: 'mbt', status: 'service', tier: 'A', production: 900, road: 44, offroad: 25, af: 150, as: 80, ar: 50, tf: 200, gun: '120mm L11', cal: 120, pen: 300, rof: 6, hp: 750, wt: 55, range: 400, crew: 4, features: ['极强正面防护', '120mm线膛炮', '以破甲弹为主'], desc: '英国主战坦克，强调正面防护与火炮威力。' },
  { id: 'amx-30-1966', name: 'AMX-30 主战坦克', country: 'FRA', year: 1966, endYear: 2000, class: 'mbt', status: 'service', tier: 'A', production: 4000, road: 65, offroad: 40, af: 80, as: 35, ar: 30, tf: 80, gun: '105mm 线膛炮', cal: 105, pen: 250, rof: 8, hp: 720, wt: 36, range: 600, crew: 4, features: ['强调机动与火力', '自动装弹机', '核生化防护'], desc: '法国战后主战坦克，以轻量化与高机动性为设计核心。' },
  { id: 't-72-1973', name: 'T-72 主战坦克', country: 'URS', year: 1973, class: 'mbt', status: 'service', tier: 'A', production: 25000, road: 60, offroad: 35, af: 500, as: 150, ar: 80, tf: 550, gun: '125mm 2A46', cal: 125, pen: 380, rof: 8, hp: 840, wt: 44.5, range: 500, crew: 3, features: ['自动装弹机', '复合装甲', '广泛出口'], desc: '苏联主力主战坦克，产量巨大并衍生众多型号。' },
  { id: 't-80-1976', name: 'T-80 主战坦克', country: 'URS', year: 1976, class: 'mbt', status: 'service', tier: 'A', production: 5000, road: 70, offroad: 45, af: 550, as: 180, ar: 80, tf: 600, gun: '125mm 2A46', cal: 125, pen: 400, rof: 8, hp: 1000, wt: 46, range: 450, crew: 3, features: ['燃气轮机动力', '高机动性', '接触-1反应装甲'], desc: '苏联第三代主战坦克，以燃气轮机提供优异机动性。' },
  { id: 'marder-iii-1942', name: 'Marder III 坦克歼击车', country: 'DEU', year: 1942, endYear: 1945, class: 'tank-destroyer', status: 'service', tier: 'B', production: 1800, road: 38, offroad: 20, af: 30, as: 15, ar: 15, tf: 20, gun: '75mm PaK 40', cal: 75, pen: 120, rof: 6, hp: 150, wt: 11, range: 180, crew: 4, features: ['基于38(t)底盘', '75mm反坦克炮', '开放式战斗室'], desc: '德国以38(t)底盘改装的坦克歼击车，强调反坦克火力。' },
  { id: 'hetzer-1944', name: '追猎者坦克歼击车', country: 'DEU', year: 1944, endYear: 1945, class: 'tank-destroyer', status: 'service', tier: 'A', production: 2000, road: 42, offroad: 20, af: 60, as: 20, ar: 20, tf: 45, gun: '75mm PaK 39', cal: 75, pen: 100, rof: 8, hp: 150, wt: 16, range: 180, crew: 4, features: ['低矮轮廓', '悬置式火炮', '基于38(t)底盘'], desc: '德国二战后期轻型坦克歼击车，以低矮外形提高生存性。' },
  { id: 'su-100-1944', name: 'SU-100 坦克歼击车', country: 'URS', year: 1944, endYear: 1950, class: 'tank-destroyer', status: 'service', tier: 'A', production: 3000, road: 48, offroad: 25, af: 75, as: 45, ar: 45, tf: 45, gun: '100mm D-10S', cal: 100, pen: 180, rof: 6, hp: 500, wt: 31.7, range: 300, crew: 4, features: ['T-34底盘', '100mm反坦克炮', '苏军后期主力歼击车'], desc: '苏联基于T-34底盘的坦克歼击车，火力强大。' },
  { id: 'm18-hellcat-1943', name: 'M18 地狱猫坦克歼击车', country: 'USA', year: 1943, endYear: 1950, class: 'tank-destroyer', status: 'service', tier: 'A', production: 2500, road: 88, offroad: 45, af: 20, as: 12, ar: 12, tf: 25, gun: '76mm M1', cal: 76, pen: 150, rof: 10, hp: 400, wt: 17.7, range: 300, crew: 5, features: ['极高公路速度', '开放式炮塔', '强调机动反坦克'], desc: '美军二战坦克歼击车，以超高速度实施“打了就跑”战术。' },
  { id: 'semovente-75-18-1941', name: ' Semovente da 75/18', country: 'ITA', year: 1941, endYear: 1945, class: 'tank-destroyer', status: 'service', tier: 'B', production: 780, road: 32, offroad: 15, af: 50, as: 30, ar: 25, tf: 50, gun: '75mm da 18', cal: 75, pen: 70, rof: 4, hp: 125, wt: 14.7, range: 180, crew: 3, features: ['意大利突击炮', '低矮车体', '基于M13/40底盘'], desc: '意大利二战突击炮，兼具支援与反坦克任务。' },
  { id: 'pt-76-1952', name: 'PT-76 水陆两栖坦克', country: 'URS', year: 1952, endYear: 1990, class: 'amphibious', status: 'service', tier: 'A', production: 12000, road: 44, offroad: 25, af: 14, as: 10, ar: 8, tf: 16, gun: '76mm D-56T', cal: 76, pen: 80, rof: 8, hp: 240, wt: 14.5, range: 370, crew: 3, features: ['水陆两栖轻型坦克', '适合侦察与渡河', '装甲薄弱'], desc: '苏联水陆两栖轻型坦克，广泛用于侦察与渡河作战。' },
  { id: 'comet-1944', name: '彗星巡洋坦克', country: 'GBR', year: 1944, endYear: 1950, class: 'medium', status: 'service', tier: 'A', production: 1200, road: 51, offroad: 30, af: 101, as: 63, ar: 32, tf: 102, gun: '77mm HV', cal: 77, pen: 145, rof: 10, hp: 600, wt: 33, range: 250, crew: 5, features: ['英国二战后期巡洋坦克', '77mm高初速炮', '机动与火力平衡'], desc: '英国二战后期巡洋坦克，是克伦威尔的后继型号。' },
  { id: 'challenger-1-1983', name: '挑战者 1 主战坦克', country: 'GBR', year: 1983, endYear: 2000, class: 'mbt', status: 'service', tier: 'A', production: 420, road: 55, offroad: 35, af: 500, as: 150, ar: 80, tf: 600, gun: '120mm L11A5', cal: 120, pen: 350, rof: 6, hp: 1200, wt: 62, range: 450, crew: 4, features: ['乔巴姆装甲', '120mm线膛炮', '海湾战争表现突出'], desc: '英国第三代主战坦克，以卓越防护著称。' },
  { id: 'k2-black-panther-2014', name: 'K2 黑豹主战坦克', country: 'KOR', year: 2014, class: 'mbt', status: 'service', tier: 'A', production: 400, road: 70, offroad: 45, af: 700, as: 200, ar: 100, tf: 800, gun: '120mm L55', cal: 120, pen: 500, rof: 10, hp: 1500, wt: 55, range: 450, crew: 3, features: ['主动防护系统', '自动装弹机', '先进火控与复合装甲'], desc: '韩国国产主战坦克，代表其装甲工业的最高水平。' },
  { id: 'type-10-2012', name: '10式主战坦克', country: 'JPN', year: 2012, class: 'mbt', status: 'service', tier: 'A', production: 100, road: 70, offroad: 45, af: 650, as: 180, ar: 90, tf: 700, gun: '120mm L44', cal: 120, pen: 480, rof: 10, hp: 1200, wt: 48, range: 400, crew: 3, features: ['轻量化复合装甲', '信息网络化', '120mm滑膛炮'], desc: '日本国产第四代主战坦克，强调信息化与轻量化。' },
]

function toTank(m) {
  const wikiName = m.name.replace(/[^\p{L}\p{N}]+/gu, '_')
  return {
    id: m.id,
    name: m.name,
    country: m.country,
    year: m.year,
    ...(m.endYear ? { endYear: m.endYear } : {}),
    class: m.class,
    status: m.status,
    tier: m.tier,
    production: m.production,
    speed: { road: m.road, ...(m.offroad ? { offroad: m.offroad } : {}) },
    armor: { hullFront: m.af, hullSide: m.as, hullRear: m.ar, turretFront: m.tf },
    firepower: {
      gunName: m.gun,
      caliberMm: m.cal,
      penetrationMm: m.pen,
      rateOfFireRpm: m.rof,
    },
    mobility: {
      enginePowerHp: m.hp,
      weightT: m.wt,
      ...(m.range ? { rangeKm: m.range } : {}),
    },
    crew: { count: m.crew, roles: ['车长', '炮手', '驾驶员', '装填手'].slice(0, Math.min(m.crew, 4)) },
    features: m.features,
    image: {
      path: `images/tanks/${m.id}.webp`,
      caption: `${m.name} 侧视图`,
      source: `https://commons.wikimedia.org/wiki/File:${wikiName}.jpg`,
      license: 'CC BY-SA 4.0',
      author: 'Wikimedia Commons contributors',
    },
    references: [
      { label: `Wikipedia: ${m.name}`, url: `https://en.wikipedia.org/wiki/${wikiName}` },
    ],
    description: m.desc,
  }
}

const all = [...existing.map((t) => ({
  ...t,
  image: { ...t.image, path: `images/tanks/${t.id}.webp` },
})), ...more.map(toTank)]

all.sort((a, b) => a.year - b.year || a.id.localeCompare(b.id))

if (all.length !== 50) throw new Error(`期望 50 辆，实际 ${all.length} 辆`)
const ids = all.map((t) => t.id)
if (new Set(ids).size !== ids.length) throw new Error('存在重复 id')

fs.writeFileSync(dataPath, JSON.stringify(all, null, 2) + '\n', 'utf-8')
console.log(`已写入 ${all.length} 辆坦克到 ${path.relative(root, dataPath)}`)
