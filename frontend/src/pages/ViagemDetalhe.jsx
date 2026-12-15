import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api.js'

const PONTOS = ['Pau dos Ferros - Centro', 'Alexandria', 'São Miguel', 'Encanto']

export default function ViagemDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [viagem, setViagem] = useState(null)
  const [eu, setEu] = useState(null)
  const [ponto, setPonto] = useState(PONTOS[0])

  function carregar() {
    api.get(`/viagens/${id}`).then((r) => setViagem(r.data))
  }

  useEffect(() => {
    carregar()
    api.get('/me').then((r) => setEu(r.data))
  }, [id])

  async function confirmarPresenca() {
    try {
      await api.post('/confirmacoes', { viagem_id: Number(id), ponto_embarque: ponto })
      carregar()
    } catch (err) {
      alert(err.response?.data?.detail || 'Erro ao confirmar')
    }
  }

  async function registrarEmbarque(c) {
    await api.put(`/confirmacoes/${c.id}`, {
      viagem_id: c.viagem_id,
      ponto_embarque: c.ponto_embarque,
      status: 'Embarcou',
    })
    carregar()
  }

  async function cancelar(c) {
    await api.delete(`/confirmacoes/${c.id}`)
    carregar()
  }

  async function excluirViagem() {
    if (!confirm('Excluir esta viagem?')) return
    await api.delete(`/viagens/${id}`)
    navigate('/')
  }

  if (!viagem) return <p>Carregando...</p>

  const jaConfirmou = eu && viagem.confirmacoes.some((c) => c.usuario_id === eu.id)

  return (
    <div>
      <Link to="/">← Voltar</Link>
      <h2>{viagem.sentido}</h2>
      <div className="card sem-link">
        <div>
          <p><strong>Data:</strong> {viagem.data}</p>
          <p><strong>Horário:</strong> {viagem.horario}</p>
          <p><strong>Ônibus:</strong> {viagem.onibus_placa}</p>
          <p><strong>Status:</strong> {viagem.status}</p>
        </div>
        <div className="direita">
          <Link to={`/viagens/${id}/editar`} className="btn-claro">Editar</Link>
          <button className="btn-perigo" onClick={excluirViagem}>Excluir</button>
        </div>
      </div>

      {!jaConfirmou && (
        <div className="filtros">
          <select value={ponto} onChange={(e) => setPonto(e.target.value)}>
            {PONTOS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="btn" onClick={confirmarPresenca}>Confirmar presença</button>
        </div>
      )}

      <h3>Passageiros ({viagem.confirmacoes.length})</h3>
      {viagem.confirmacoes.length === 0 && <p>Ninguém confirmou ainda.</p>}
      {viagem.confirmacoes.map((c) => (
        <div className="card sem-link" key={c.id}>
          <div>
            <strong>{c.usuario_nome}</strong>
            <p className="sub">{c.ponto_embarque}</p>
          </div>
          <div className="direita">
            <span className={c.status === 'Embarcou' ? 'tag verde' : 'tag'}>{c.status}</span>
            {c.status !== 'Embarcou' && (
              <button className="btn-claro" onClick={() => registrarEmbarque(c)}>Registrar embarque</button>
            )}
            <button className="btn-perigo" onClick={() => cancelar(c)}>Cancelar</button>
          </div>
        </div>
      ))}
    </div>
  )
}
