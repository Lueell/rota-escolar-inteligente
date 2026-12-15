import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api.js'

export default function Cadastro() {
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [perfil, setPerfil] = useState('aluno')
  const [erro, setErro] = useState('')
  const navigate = useNavigate()

  async function cadastrar(e) {
    e.preventDefault()
    setErro('')
    try {
      await api.post('/cadastro', { nome, email, senha, perfil })
      alert('Cadastro realizado! Faça o login.')
      navigate('/login')
    } catch (err) {
      setErro(err.response?.data?.detail || 'Erro ao cadastrar')
    }
  }

  return (
    <div className="login-box">
      <h1>Criar conta</h1>
      <form onSubmit={cadastrar}>
        <label>Nome</label>
        <input value={nome} onChange={(e) => setNome(e.target.value)} required />
        <label>E-mail</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Senha</label>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        <label>Perfil</label>
        <select value={perfil} onChange={(e) => setPerfil(e.target.value)}>
          <option value="aluno">Aluno</option>
          <option value="responsavel">Responsável pelo transporte</option>
        </select>
        {erro && <p className="erro">{erro}</p>}
        <button type="submit" className="btn">Cadastrar</button>
      </form>
      <p className="sub"><Link to="/login">Voltar ao login</Link></p>
    </div>
  )
}
