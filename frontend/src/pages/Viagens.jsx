import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import { rotulo } from '../ui.jsx'

export default function Viagens() {
  const [viagens, setViagens] = useState(null)
  const [eu, setEu] = useState(null)
  const [sentido, setSentido] = useState('')
  const [data, setData] = useState('')

  useEffect(() => { api.get('/me').then((r) => setEu(r.data)) }, [])
  useEffect(() => {
    api.get('/viagens', { params: { sentido: sentido || undefined, data: data || undefined } })
      .then((r) => setViagens(r.data))
  }, [sentido, data])

  return (
    <>
      {eu && <p className="sub"> {eu.nome}</p>}
      <h1>Viagens</h1>
      <div className="filtros">
        <label>Data<input type="date" value={data} onChange={(e) => setData(e.target.value)} /></label>
        <label>Sentido
          <select value={sentido} onChange={(e) => setSentido(e.target.value)}>
            <option value="">Todos</option>
            <option>Ida ao IFRN</option>
            <option>Volta para a cidade</option>
          </select>
        </label>
      </div>
      {eu?.perfil === 'responsavel' && <Link to="/viagens/nova" className="btn">Nova viagem</Link>}
      {!viagens && <p>Carregando viagens...</p>}
      {viagens?.length === 0 && <p>Nenhuma viagem nesse filtro.</p>}
      {viagens?.map((v) => (
        <Link to={`/viagens/${v.id}`} key={v.id} className="caixa card">
          <div className="linha"><span className="sub">{rotulo(v.data)}</span><span className="tag">{v.status}</span></div>
          <strong className="hora">{v.horario}</strong>
          <strong>{v.sentido}</strong>
          <span className="sub"> {v.onibus_placa} ·  {v.total_confirmados} confirmado(s)</span>
        </Link>
      ))}
    </>
  )
}