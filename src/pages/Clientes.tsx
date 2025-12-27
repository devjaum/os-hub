import { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Plus, Trash2, Search } from 'lucide-react';
import { ICliente } from '../interface';
import React from 'react';
import { Pencil } from 'lucide-react';

declare global {
  interface Window {
    api: any; 
  }
}
export function Clientes() {
  const [clientes, setClientes] = useState<ICliente[]>([]);
  const [showForm, setShowForm] = useState(false);
  
  const [novoCliente, setNovoCliente] = useState<ICliente>({
    nome: '', documento: '', telefone: '', endereco: ''
  });

  useEffect(() => {
    carregarClientes();
  }, []);

  async function carregarClientes() {
    const dados = await window.api.getClientes();
    setClientes(dados);
  }

  async function handleSalvar(e: React.FormEvent) {
      e.preventDefault();
      
      let res;
      if (novoCliente.id) {
        res = await window.api.updateCliente(novoCliente);
      } else {
        res = await window.api.addCliente(novoCliente);
      }

      if (res.sucesso) {
        setShowForm(false);
        setNovoCliente({ nome: '', documento: '', telefone: '', endereco: '' });
        carregarClientes();
      } else {
        alert('Erro ao salvar');
      }
    }

  async function handleDelete(id: number) {
    if(confirm('Tem certeza que deseja excluir este cliente?')) {
        await window.api.deleteCliente(id);
        carregarClientes();
    }
  }

  function handleEdit(cliente: ICliente) {
    setNovoCliente(cliente);
    setShowForm(true);
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      
      <main className="flex-1 p-8 overflow-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Clientes</h1>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} /> Novo Cliente
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 animate-fade-in-down">
            <h2 className="text-lg font-semibold mb-4">Novo Cadastro</h2>
            <form onSubmit={handleSalvar} className="grid grid-cols-2 gap-4">
              <input 
                placeholder="Nome Completo" 
                className="border p-2 rounded"
                value={novoCliente.nome}
                onChange={e => setNovoCliente({...novoCliente, nome: e.target.value})}
                required
              />
              <input 
                placeholder="CPF/CNPJ" 
                className="border p-2 rounded"
                value={novoCliente.documento}
                onChange={e => setNovoCliente({...novoCliente, documento: e.target.value})}
              />
              <input 
                placeholder="Telefone/WhatsApp" 
                className="border p-2 rounded"
                value={novoCliente.telefone}
                onChange={e => setNovoCliente({...novoCliente, telefone: e.target.value})}
              />
              <input 
                placeholder="Endereço" 
                className="border p-2 rounded"
                value={novoCliente.endereco}
                onChange={e => setNovoCliente({...novoCliente, endereco: e.target.value})}
              />
              <div className="col-span-2 flex justify-end gap-2 mt-2">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancelar</button>
                <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">Salvar</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b">
              <tr>
                <th className="p-4">Nome</th>
                <th className="p-4">Telefone</th>
                <th className="p-4">Documento</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clientes.map(cliente => (
                <tr key={cliente.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-800">{cliente.nome}</td>
                  <td className="p-4 text-gray-600">{cliente.telefone}</td>
                  <td className="p-4 text-gray-600">{cliente.documento}</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                      <button 
                          onClick={() => handleEdit(cliente)}
                          className="text-blue-400 hover:text-blue-600 p-2"
                          title="Editar"
                      >
                          <Pencil size={18} />
                      </button>
                      <button onClick={() => handleDelete(cliente.id!)} className="text-red-400 hover:text-red-600 p-2" title="Excluir">
                          <Trash2 size={18} />
                      </button>
                  </td>
                </tr>
              ))}
              {clientes.length === 0 && (
                <tr>
                    <td colSpan={4} className="p-8 text-center text-gray-400">Nenhum cliente cadastrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}