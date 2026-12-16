import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import api from '../api.js'

import { PONTOS, Mapa, rotulo } from '../ui.jsx'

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
      <div className="hero">
        <p className="destaque">{rotulo(viagem.data)} · {viagem.status}</p>
        <h1>{viagem.horario}</h1>
        <p>Ônibus {viagem.onibus_placa}</p>
      </div>
      <Mapa />
      {eu?.perfil === 'responsavel' && (
        <div className="linha">
          <Link to={`/viagens/${id}/editar`} className="btn-claro">Editar</Link>
          <button className="btn-perigo" onClick={excluirViagem}>Excluir</button>
        </div>
      )}

      {!jaConfirmou && viagem.status !== 'Concluída' && (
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
        <div className="caixa linha" key={c.id}>
          <div>
            <strong>{c.usuario_nome}</strong>
            <p className="sub">{c.ponto_embarque}</p>
          </div>
          <div className="direita">
            <span className={c.status === 'Embarcou' ? 'tag verde' : 'tag'}>{c.status}</span>
            {eu?.perfil === 'responsavel' && c.status !== 'Embarcou' && (
              <button className="btn-claro" onClick={() => registrarEmbarque(c)}>Registrar embarque</button>
            )}
            {(eu?.perfil === 'responsavel' || eu?.id === c.usuario_id) && viagem.status !== 'Concluída' && (
              <button className="btn-perigo" onClick={() => cancelar(c)}>Cancelar</button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}