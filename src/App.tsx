import { HashRouter, Routes, Route } from 'react-router-dom';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Clientes } from './pages/Clientes';
import { OrdensServico } from './pages/OrdensServico';
import { DetalhesOS } from './pages/DetalhesOS';
import { Equipe } from './pages/Equipe';

import React from 'react';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clientes" element={<Clientes />} />
        <Route path="/ordens-servico" element={<OrdensServico />} />
        <Route path="/ordens-servico/:id" element={<DetalhesOS />} />
        <Route path="/equipe" element={<Equipe />} />
      </Routes>
    </HashRouter>
  );
}

export default App;