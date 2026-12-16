import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api.js'
import { Onibus } from '../ui.jsx'

export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const navigate = useNavigate()

  async function autenticar(username, password) {
    const r = await api.post('/login', new URLSearchParams({ username, password }))
    localStorage.setItem('token', r.data.access_token)
    navigate('/')
  }

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    try { await autenticar(email, senha) } catch { setErro('E-mail ou senha incorretos') }
  }

  // Demonstração: cria a conta fictícia no primeiro acesso
  async function rapido(perfil, nome) {
    setErro('')
    setEnviando(true)
    const conta = { nome, perfil, email: `demo.${perfil}@exemplo.com`, senha: 'demo123' }
    try {
      await api.post('/cadastro', conta).catch(() => {})
      await autenticar(conta.email, conta.senha)
    } catch { setErro('Não foi possível entrar. Tente novamente.') }
    setEnviando(false)
  }

  return (
    <div className="container">
      <div className="hero">
        <p className="destaque">IFRN · Pau dos Ferros</p>
        <h1>Transporte Escolar por NFC</h1>
        <Onibus />
      </div>
      <form onSubmit={entrar} className="caixa">
        <h2>Entrar</h2>
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Senha<input type="password" minLength="6" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
        {erro && <p className="erro">{erro}</p>}
        <button className="btn">Entrar</button>
        <p className="sub">Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
      </form>
      <button className="caixa rapido" disabled={enviando} onClick={() => rapido('aluno', 'Larissa Moura')}> Entrar como aluno</button>
      <button className="caixa rapido" disabled={enviando} onClick={() => rapido('responsavel', 'Francisco Diógenes')}> Entrar como responsável</button>
    </div>
  )
}