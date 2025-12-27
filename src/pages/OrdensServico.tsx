import { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Plus, Search, User, AlertCircle, CheckCircle, Clock, ShieldAlert } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { IOS, ICliente } from '../interface';
import React from 'react';

export function OrdensServico() {
  const [listaOS, setListaOS] = useState<IOS[]>([]);
  const [clientes, setClientes] = useState<ICliente[]>([]);
  const [showModal, setShowModal] = useState(false);
  const location = useLocation()
  const [filtro, setFiltro] = useState('');
  const navigate = useNavigate();

  const [novaOS, setNovaOS] = useState({ cliente_id: '', descricao: '', prioridade: 'normal' });

  useEffect(() => {
    if (location.state && location.state.filtro) {
        setFiltro(location.state.filtro);
    }
  }, [location]);

  useEffect(() => { carregarDados(); }, []);

  async function carregarDados() {
    const osData = await window.api.getOS();
    setListaOS(osData);
    const clientesData = await window.api.getClientes();
    setClientes(clientesData);
  }

  async function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    if (!novaOS.cliente_id) return alert('Selecione um cliente!');

    const res = await window.api.createOS({
      cliente_id: Number(novaOS.cliente_id),
      descricao_problema: novaOS.descricao,
    });

    if (res.sucesso) {
      setShowModal(false);
      setNovaOS({ cliente_id: '', descricao: '', prioridade: 'normal' });
      carregarDados();
    }
  }

  const osFiltradas = listaOS.filter(os => 
    os.nome_cliente?.toLowerCase().includes(filtro.toLowerCase()) ||
    os.id?.toString().includes(filtro) ||
    os.prioridade?.toLowerCase().includes(filtro.toLowerCase())
  );

  const getStatusInfo = (status: string) => {
    switch(status) {
        case 'finalizado': return { color: 'text-green-600 bg-green-50 border-green-200', icon: CheckCircle, label: 'Finalizado' };
        case 'aguardando_aprovacao': return { color: 'text-orange-600 bg-orange-50 border-orange-200', icon: ShieldAlert, label: 'Aprovação' };
        case 'em_andamento': return { color: 'text-blue-600 bg-blue-50 border-blue-200', icon: Clock, label: 'Andamento' };
        default: return { color: 'text-yellow-600 bg-yellow-50 border-yellow-200', icon: AlertCircle, label: 'Aberto' };
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="bg-white border-b px-8 py-5 flex justify-between items-center shadow-sm z-10">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Ordens de Serviço</h1>
            <p className="text-sm text-gray-500">Gerencie o fluxo de trabalho da assistência</p>
          </div>
          
          <div className="flex gap-3">
             <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                <input 
                    placeholder="Buscar OS ou Cliente..." 
                    className="pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64 text-sm"
                    value={filtro}
                    onChange={e => setFiltro(e.target.value)}
                />
             </div>
             <button 
                onClick={() => setShowModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-lg shadow-blue-200 transition-all"
            >
                <Plus size={18} /> Nova OS
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
            <div className="grid grid-cols-1 gap-4">
            {osFiltradas.map(os => {
                const statusInfo = getStatusInfo(os.status);
                const StatusIcon = statusInfo.icon;

                return (
                    <div 
                        key={os.id} 
                        onClick={() => navigate(`/ordens-servico/${os.id}`)}
                        className={`bg-white rounded-xl border p-5 flex items-center justify-between hover:shadow-md transition-all cursor-pointer group relative overflow-hidden
                            ${os.prioridade === 'urgente' ? 'border-l-4 border-l-red-500' : os.prioridade === 'importante' ? 'border-l-4 border-l-orange-500' : 'border-l-4 border-l-blue-500'}
                        `}
                    >
                        {os.prioridade === 'urgente' && <div className="absolute top-0 right-0 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-1 rounded-bl-lg">URGENTE</div>}

                        <div className="flex items-center gap-6">
                            <div className="flex flex-col items-center justify-center w-16 h-16 bg-gray-50 rounded-lg border border-gray-100">
                                <span className="text-xs text-gray-400 font-bold uppercase">OS</span>
                                <span className="text-xl font-bold text-gray-700">#{os.id}</span>
                            </div>
                            
                            <div>
                                <h3 className="font-bold text-gray-800 text-lg">{os.nome_cliente}</h3>
                                <p className="text-gray-500 text-sm line-clamp-1">{os.descricao_problema}</p>
                                
                                <div className="flex items-center gap-3 mt-2">
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 border ${statusInfo.color}`}>
                                        <StatusIcon size={12} /> {statusInfo.label}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {new Date(os.data_abertura!).toLocaleDateString('pt-BR')}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="text-right min-w-[150px]">
                            {os.nome_tecnico ? (
                                <div className="flex flex-col items-end">
                                    <span className="text-xs text-gray-400 mb-1">Responsável</span>
                                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                                        <User size={14} className="text-gray-500"/>
                                        <span className="text-sm font-medium text-gray-700">{os.nome_tecnico}</span>
                                    </div>
                                    {os.etapa_pessoal && os.etapa_pessoal !== 'fila' && (
                                        <span className="text-[10px] mt-1 text-blue-500 font-bold uppercase tracking-wide">
                                            {os.etapa_pessoal}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                <span className="text-xs text-gray-400 italic bg-gray-50 px-3 py-1 rounded-full">Não atribuído</span>
                            )}
                        </div>
                    </div>
                )
            })}
            </div>
        </div>

        {showModal && (
             <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm">
                <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-2xl">
                    <h2 className="text-xl font-bold mb-4">Nova Ordem de Serviço</h2>
                    <select 
                        className="w-full border p-2 rounded mb-4"
                        onChange={e => setNovaOS({...novaOS, cliente_id: e.target.value})}
                    >
                        <option value="">Selecione o Cliente</option>
                        {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                    <textarea 
                        className="w-full border p-2 rounded mb-4" 
                        placeholder="Descrição do problema..."
                        onChange={e => setNovaOS({...novaOS, descricao: e.target.value})}
                    />
                    <div className="flex justify-end gap-2">
                        <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded">Cancelar</button>
                        <button onClick={handleSalvar} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Criar OS</button>
                    </div>
                </div>
             </div>
        )}
      </main>
    </div>
  );
}