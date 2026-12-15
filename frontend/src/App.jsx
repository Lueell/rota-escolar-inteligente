import { Routes, Route, Navigate, Outlet, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Viagens from './pages/Viagens.jsx'
import ViagemDetalhe from './pages/ViagemDetalhe.jsx'
import ViagemForm from './pages/ViagemForm.jsx'

// Rota privada: sem token, volta para o login
function RotaPrivada() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" />
  }

  function sair() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div>
      <header className="topo">
        <Link to="/" className="logo">🚌 Rota Escolar Inteligente</Link>
        <button className="btn-sair" onClick={sair}>Sair</button>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route element={<RotaPrivada />}>
        <Route path="/" element={<Viagens />} />
        <Route path="/viagens/nova" element={<ViagemForm />} />
        <Route path="/viagens/:id" element={<ViagemDetalhe />} />
        <Route path="/viagens/:id/editar" element={<ViagemForm />} />
      </Route>
    </Routes>
  )
}
