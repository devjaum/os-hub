import { useState } from 'react';
import { Wrench, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import React from 'react';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    try {
      
      const resultado = await window.api.login(email, senha);

      if (resultado.sucesso) {
        localStorage.setItem('usuario_logado', JSON.stringify(resultado.usuario));
        navigate('/dashboard');
      } else {
        setErro(resultado.mensagem);
      }
    } catch (err) {
      setErro('Erro ao comunicar com o servidor.');
    }
  };

  return (
    <div className="h-screen w-full bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md overflow-hidden">
        
        <div className="bg-blue-600 p-8 text-center">
          <div className="mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
            <Wrench className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Gestão de OS</h1>
          <p className="text-blue-100 text-sm mt-1">Acesse sua conta para continuar</p>
        </div>

        {erro && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-sm">
            {erro}
          </div>)
        }
  

        <form onSubmit={handleLogin} className="p-8 space-y-6">
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">E-mail</label>
            <div className="relative">
              <User className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="seu@email.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Senha</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
              <input 
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)} 
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-blue-600/30"
          >
            Entrar no Sistema
          </button>
        </form>
        
        <div className="bg-gray-50 px-8 py-4 text-center">
            <p className="text-xs text-gray-500">Sistema V1.0 - Desenvolvido por DevJaum</p>
        </div>
      </div>
    </div>
  );
}