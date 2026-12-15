import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const navigate = useNavigate()

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    try {
      // o login do FastAPI espera "username" e "password" em formato de formulario
      const dados = new URLSearchParams()
      dados.append('username', email)
      dados.append('password', senha)
      const resposta = await api.post('/login', dados)
      localStorage.setItem('token', resposta.data.access_token)
      navigate('/')
    } catch (err) {
      setErro('E-mail ou senha incorretos')
    }
  }

  return (
    <div className="login-box">
      <h1>🚌 Rota Escolar Inteligente</h1>
      <p className="sub">Gestão do transporte escolar</p>
      <form onSubmit={entrar}>
        <label>E-mail</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Senha</label>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        {erro && <p className="erro">{erro}</p>}
        <button type="submit" className="btn">Entrar</button>
      </form>
      <p className="sub">Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </div>
  )
}
