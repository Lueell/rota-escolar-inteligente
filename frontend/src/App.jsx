import { Routes, Route, Navigate, Outlet, NavLink, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Cadastro from './pages/Cadastro.jsx'
import Viagens from './pages/Viagens.jsx'
import ViagemDetalhe from './pages/ViagemDetalhe.jsx'
import ViagemForm from './pages/ViagemForm.jsx'
import Confirmar from './pages/Confirmar.jsx'

// Rota privada: sem token, volta para o login
function RotaPrivada() {
  const navigate = useNavigate()
  if (!localStorage.getItem('token')) return <Navigate to="/login" />
  function sair() {
    localStorage.removeItem('token')
    navigate('/login')
  }
  return (
    <>
      <main className="container"><Outlet /></main>
      <nav className="menu">
        <NavLink to="/" end><i>☰</i>Viagens</NavLink>
        <NavLink to="/confirmar"><i>✓</i>Confirmar</NavLink>
        <button onClick={sair}><i>↪</i>Sair</button>
      </nav>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route element={<RotaPrivada />}>
        <Route path="/" element={<Viagens />} />
        <Route path="/confirmar" element={<Confirmar />} />
        <Route path="/viagens/nova" element={<ViagemForm />} />
        <Route path="/viagens/:id" element={<ViagemDetalhe />} />
        <Route path="/viagens/:id/editar" element={<ViagemForm />} />
      </Route>
    </Routes>
  )
}