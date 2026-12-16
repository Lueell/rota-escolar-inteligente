import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api.js'
import { PONTOS, hoje, rotulo } from '../ui.jsx'

export default function Confirmar() {
  const [viagens, setViagens] = useState([])
  const [id, setId] = useState('')
  const [ponto, setPonto] = useState('')
  const [erro, setErro] = useState('')
  const [feita, setFeita] = useState(null)

  useEffect(() => {
    api.get('/viagens').then((r) => setViagens(r.data.filter((v) => v.data >= hoje() && v.status !== 'Concluída')))
  }, [])

  async function confirmar(e) {
    e.preventDefault()
    setErro('')
    try {
      await api.post('/confirmacoes', { viagem_id: Number(id), ponto_embarque: ponto })
      setFeita(viagens.find((v) => v.id === Number(id)))
    } catch (err) { setErro(err.response?.data?.detail || 'Erro ao confirmar') }
  }

  if (feita) return (
    <div className="caixa centro">
      <div className="ok">✓</div>
      <h2>Tudo certo!</h2>
      <p>{rotulo(feita.data)} às {feita.horario}<br />{feita.sentido}</p>
      <Link className="btn" to={`/viagens/${feita.id}`}>Ver viagem</Link>
      <button className="link" onClick={() => { setFeita(null); setId('') }}>Nova confirmação</button>
    </div>
  )

  return (
    <>
      <h1>Confirmar viagem</h1>
      <form className="caixa" onSubmit={confirmar}>
        <label>Viagem *
          <select value={id} onChange={(e) => setId(e.target.value)} required>
            <option value="">Selecione a viagem</option>
            {viagens.map((v) => <option key={v.id} value={v.id}>{rotulo(v.data)} {v.horario} - {v.sentido}</option>)}
          </select>
        </label>
        <label>Ponto de embarque *
          <select value={ponto} onChange={(e) => setPonto(e.target.value)} required>
            <option value="">Selecione o ponto</option>
            {PONTOS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        {erro && <p className="erro">{erro}</p>}
        <button className="btn">Confirmar</button>
      </form>
    </>
  )
}