import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'

export default function Viagens() {
  const [viagens, setViagens] = useState([])
  const [painel, setPainel] = useState(null)
  const [sentido, setSentido] = useState('')
  const [data, setData] = useState('')

  // Busca de novo sempre que um filtro mudar
  useEffect(() => {
    const params = {}
    if (sentido) params.sentido = sentido
    if (data) params.data = data
    api.get('/viagens', { params }).then((r) => setViagens(r.data))
  }, [sentido, data])

  useEffect(() => {
    api.get('/painel').then((r) => setPainel(r.data))
  }, [])

  return (
    <div>
      <h2>Viagens</h2>

      {painel && (
        <div className="painel">
          <div className="total"><strong>{painel.total_viagens}</strong><span>Viagens</span></div>
          <div className="total"><strong>{painel.total_onibus}</strong><span>Ônibus</span></div>
          <div className="total"><strong>{painel.total_confirmacoes}</strong><span>Confirmações</span></div>
          <div className="total"><strong>{painel.total_embarques}</strong><span>Embarques</span></div>
        </div>
      )}

      <div className="filtros">
        <select value={sentido} onChange={(e) => setSentido(e.target.value)}>
          <option value="">Todos os sentidos</option>
          <option value="Ida ao IFRN">Ida ao IFRN</option>
          <option value="Volta para a cidade">Volta para a cidade</option>
        </select>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        <button className="btn-claro" onClick={() => { setSentido(''); setData('') }}>Limpar</button>
        <Link to="/viagens/nova" className="btn">+ Nova viagem</Link>
      </div>

      {viagens.length === 0 && <p>Nenhuma viagem encontrada.</p>}

      {viagens.map((v) => (
        <Link to={`/viagens/${v.id}`} key={v.id} className="card">
          <div>
            <strong>{v.data} às {v.horario}</strong>
            <p>{v.sentido}</p>
            <p className="sub">Ônibus {v.onibus_placa}</p>
          </div>
          <div className="direita">
            <span className="tag">{v.status}</span>
            <p className="sub">{v.total_confirmados} confirmado(s)</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
