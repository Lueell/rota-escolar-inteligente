
export const PONTOS = ['Pau dos Ferros - Centro', 'Alexandria', 'São Miguel', 'Encanto']
export const hoje = () => new Date().toLocaleDateString('sv-SE')
export const dataBR = (d) => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })
export const rotulo = (d) => (d === hoje() ? 'Hoje, ' : '') + dataBR(d)
 
export function Onibus() {
  return (
    <svg className="bus" viewBox="0 0 120 70" aria-hidden="true">
      <rect x="4" y="8" width="112" height="46" rx="10" fill="#ffc226" />
      {[12, 34, 56, 78].map((x) => <rect key={x} x={x} y="16" width="18" height="16" rx="3" fill="#172544" />)}
      <rect x="99" y="16" width="11" height="32" rx="3" fill="#172544" />
      <rect x="4" y="38" width="92" height="4" fill="#172544" />
      {[28, 86].map((x) => <circle key={x} cx={x} cy="56" r="9" fill="#172544" stroke="#fff" strokeWidth="3" />)}
    </svg>
  )
}
 
// Mapa ilustrativo: a posição do ônibus é simulada, não há GPS real
export function Mapa() {
  const rota = 'M30 190 L60 140 L140 120 L170 80 L230 70 L280 25'
  return (
    <div className="caixa mapa">
      <span className="selo">GPS simulado</span>
      <svg viewBox="0 0 320 215" role="img" aria-label="Mapa ilustrativo da rota">
        <path d="M0 60 Q90 20 170 60 T320 110" fill="none" stroke="#a9d8ee" strokeWidth="12" />
        <path d={rota} fill="none" stroke="#172544" strokeWidth="9" strokeLinejoin="round" />
        <path d={rota} fill="none" stroke="#ffc226" strokeWidth="3" strokeDasharray="8 6" />
        {[[30, 190, 'Encanto'], [60, 140, 'São Miguel'], [140, 120, 'Alexandria'], [230, 70, 'Centro'], [280, 25, 'IFRN']].map(([x, y, n]) => (
          <g key={n}><circle cx={x} cy={y} r="6" fill="#fff" stroke="#172544" strokeWidth="3" /><text x={x + 10} y={y + 14} fontSize="11">{n}</text></g>
        ))}
        <circle r="11" fill="#ffc226" stroke="#172544" strokeWidth="4">
          <animateMotion dur="20s" repeatCount="indefinite" path={rota} />
        </circle>
      </svg>
    </div>
  )
}
 