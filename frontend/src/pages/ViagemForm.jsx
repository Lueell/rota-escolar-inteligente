import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api.js'

export default function ViagemForm() {
  const { id } = useParams() // se tiver id, estamos editando
  const navigate = useNavigate()
  const [onibus, setOnibus] = useState([])
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('')
  const [sentido, setSentido] = useState('Ida ao IFRN')
  const [status, setStatus] = useState('Agendada')
  const [onibusId, setOnibusId] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.get('/onibus').then((r) => {
      setOnibus(r.data)
      if (!id && r.data.length > 0) setOnibusId(r.data[0].id)
    })
    if (id) {
      api.get(`/viagens/${id}`).then((r) => {
        setData(r.data.data)
        setHorario(r.data.horario)
        setSentido(r.data.sentido)
        setStatus(r.data.status)
        setOnibusId(r.data.onibus_id)
      })
    }
  }, [id])

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    if (!data || !horario || !onibusId) {
      setErro('Preencha todos os campos obrigatórios')
      return
    }
    const corpo = { data, horario, sentido, status, onibus_id: Number(onibusId) }
    try {
      if (id) {
        await api.put(`/viagens/${id}`, corpo)
      } else {
        await api.post('/viagens', corpo)
      }
      alert('Viagem salva com sucesso!')
      navigate('/')
    } catch (err) {
      setErro('Erro ao salvar a viagem')
    }
  }

  return (
    <div>
      <Link to="/">← Voltar</Link>
      <h2>{id ? 'Editar viagem' : 'Nova viagem'}</h2>
      <form onSubmit={salvar} className="form">
        <label>Data *</label>
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        <label>Horário *</label>
        <input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} />
        <label>Sentido</label>
        <select value={sentido} onChange={(e) => setSentido(e.target.value)}>
          <option>Ida ao IFRN</option>
          <option>Volta para a cidade</option>
        </select>
        <label>Ônibus *</label>
        <select value={onibusId} onChange={(e) => setOnibusId(e.target.value)}>
          {onibus.map((o) => (
            <option key={o.id} value={o.id}>{o.placa} - {o.motorista}</option>
          ))}
        </select>
        <label>Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Agendada</option>
          <option>Em andamento</option>
          <option>Concluída</option>
        </select>
        {erro && <p className="erro">{erro}</p>}
        <button type="submit" className="btn">Salvar</button>
      </form>
    </div>
  )
}
