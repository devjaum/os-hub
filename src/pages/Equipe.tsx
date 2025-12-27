import { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Trash2, UserPlus, Shield, User } from 'lucide-react';
import React from 'react';

export function Equipe() {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [form, setForm] = useState({ nome: '', email: '', senha: '', cargo: 'tecnico' });

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const dados = await window.api.getUsuarios();
    setUsuarios(dados);
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if(!form.senha) return alert('Defina uma senha!');
    
    const res = await window.api.addUsuario(form);
    if(res.sucesso) {
        setForm({ nome: '', email: '', senha: '', cargo: 'tecnico' });
        carregar();
    } else {
        alert(res.erro);
    }
  }

  async function deletar(id: number) {
      if(confirm('Remover este acesso?')) {
          await window.api.deleteUsuario(id);
          carregar();
      }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Gerenciar Equipe</h1>

        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <UserPlus className="text-blue-500" /> Novo Membro
            </h2>
            <form onSubmit={salvar} className="grid grid-cols-4 gap-4 items-end">
                <div>
                    <label className="text-xs text-gray-500">Nome</label>
                    <input className="w-full border p-2 rounded" value={form.nome} onChange={e => setForm({...form, nome: e.target.value})} required/>
                </div>
                <div>
                    <label className="text-xs text-gray-500">E-mail</label>
                    <input className="w-full border p-2 rounded" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required/>
                </div>
                <div>
                    <label className="text-xs text-gray-500">Senha</label>
                    <input className="w-full border p-2 rounded" type="password" value={form.senha} onChange={e => setForm({...form, senha: e.target.value})} required/>
                </div>
                <div>
                    <label className="text-xs text-gray-500">Nível de Acesso</label>
                    <select className="w-full border p-2 rounded" value={form.cargo} onChange={e => setForm({...form, cargo: e.target.value})}>
                        <option value="tecnico">Técnico (Padrão)</option>
                        <option value="admin">Administrador (Chefe)</option>
                    </select>
                </div>
                <button className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Cadastrar</button>
            </form>
        </div>

        <div className="bg-white rounded-lg shadow-sm">
            {usuarios.map(u => (
                <div key={u.id} className="flex justify-between items-center p-4 border-b last:border-0">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${u.cargo === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}>
                            {u.cargo === 'admin' ? <Shield size={20}/> : <User size={20}/>}
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">{u.nome}</p>
                            <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-xs uppercase font-bold tracking-wider text-gray-400">{u.cargo}</span>
                        <button onClick={() => deletar(u.id)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button>
                    </div>
                </div>
            ))}
        </div>
      </main>
    </div>
  );
}