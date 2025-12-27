import { Home, Users, FileText, Settings, LogOut } from 'lucide-react';
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuarioLogado = JSON.parse(localStorage.getItem('usuario_logado') || '{}');
  const isAdmin = usuarioLogado.cargo === 'admin';

  const menuItems = [
    { name: 'Dashboard', icon: Home, path: '/dashboard' },
    { name: 'Clientes', icon: Users, path: '/clientes' },
    { name: 'Ordens de Serviço', icon: FileText, path: '/ordens-servico' },
  ];

  if (isAdmin) {
    menuItems.push({ name: 'Equipe / Acessos', icon: Settings, path: '/equipe' });
  }

  return (
    <div className="h-screen w-64 bg-slate-900 text-white flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-500">OS Manager</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location.pathname === item.path 
                ? 'bg-blue-600 text-white' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <item.icon size={20} />
            <span>{item.name}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="mb-4 px-4 text-xs text-slate-500">
            Logado como: <br/>
            <strong className="text-slate-300 text-sm">{usuarioLogado.nome}</strong>
        </div>
        
        <button onClick={() => {
            localStorage.clear();
            navigate('/');
        }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            Sair
        </button>
      </div>
    </div>
  );
}
