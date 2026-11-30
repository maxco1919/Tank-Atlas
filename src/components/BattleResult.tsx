import type { BattleResult } from '../utils/battle'

interface BattleResultProps {
  result: BattleResult
  onReplay: () => void
  onReset: () => void
}

export function BattleResult({ result, onReplay, onReset }: BattleResultProps) {
  const winner = result.winner
  const banner = winner === 'draw'
    ? '🤝 平局'
    : winner === 'red' ? '🔴 红军胜利！' : '🔵 蓝军胜利！'

  const diffs = [
    { label: '火力', red: result.avg.red.attack, blue: result.avg.blue.attack },
    { label: '防护', red: result.avg.red.defense, blue: result.avg.blue.defense },
    { label: '机动', red: result.avg.red.mobility, blue: result.avg.blue.mobility },
  ]
  const key = [...diffs].sort((a, b) => Math.abs(b.red - b.blue) - Math.abs(a.red - a.blue))[0]
  const leader = key.red >= key.blue ? '红军' : '蓝军'
  const gap = Math.abs(key.red - key.blue)

  const topDamage = [...result.units]
    .sort((a, b) => b.damageDealt - a.damageDealt)
    .slice(0, 3)

  return (
    <div className="battle-result">
      <div className={`battle-result__banner battle-result__banner--${winner}`}>{banner}</div>

      <p className="battle-result__summary">
        在<strong>{result.terrain.emoji} {result.terrain.name}</strong>战场：
        红军剩余 <strong>{result.survivors.red}</strong> 辆、蓝军剩余 <strong>{result.survivors.blue}</strong> 辆。
        {winner !== 'draw' && (
          <> <strong>{leader}</strong>在<strong>{key.label}</strong>上平均领先 {gap} 点，成为胜负关键。</>
        )}
      </p>

      <div className="battle-result__grid">
        <div className="battle-result__card">
          <h4>双方数据（地形修正后）</h4>
          <table className="battle-stats">
            <thead>
              <tr><th>指标</th><th>🔴 红军</th><th>🔵 蓝军</th></tr>
            </thead>
            <tbody>
              <tr><td>火力</td><td>{result.avg.red.attack}</td><td>{result.avg.blue.attack}</td></tr>
              <tr><td>防护</td><td>{result.avg.red.defense}</td><td>{result.avg.blue.defense}</td></tr>
              <tr><td>机动</td><td>{result.avg.red.mobility}</td><td>{result.avg.blue.mobility}</td></tr>
              <tr><td>剩余血量</td><td>{result.totalHp.red}</td><td>{result.totalHp.blue}</td></tr>
              <tr><td>存活坦克</td><td>{result.survivors.red}</td><td>{result.survivors.blue}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="battle-result__card">
          <h4>伤害排行</h4>
          <ol className="battle-damage-list">
            {topDamage.map((u) => (
              <li key={u.uid}>
                <span className={`side-dot side-dot--${u.side}`} />
                {u.tank.name}
                <strong>{u.damageDealt}</strong>
              </li>
            ))}
          </ol>
          <h4>地形影响</h4>
          <ul className="battle-tips">
            {result.terrain.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </div>
      </div>

      <p className="footnote">
        结果由双方坦克的速度、装甲、火力评分与地形修正共同决定，同一编队与战场会得到相同结果，方便反复比较。
      </p>

      <div className="battle-result__actions">
        <button className="btn" onClick={onReplay}>▶ 再看一遍</button>
        <button className="btn btn--ghost" onClick={onReset}>重新选车</button>
      </div>
    </div>
  )
}
