import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { 
  Save, ArrowLeft, Printer, ShieldAlert, Ban, Check, 
  User, Flame, Bookmark, AlertTriangle, Briefcase, RefreshCcw
} from 'lucide-react';
import { IOS } from '../interface';
import React from 'react';

export function DetalhesOS() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [os, setOs] = useState<IOS | null>(null);
  
  const [usuarios, setUsuarios] = useState<any[]>([]);

  const [relatorio, setRelatorio] = useState('');
  const [valor, setValor] = useState(0);

  const usuarioLogado = JSON.parse(localStorage.getItem('usuario_logado') || '{}');
  const isAdmin = usuarioLogado.cargo === 'admin';
  
  const temDono = !!os?.tecnico_id;
  const souDono = os?.tecnico_id === usuarioLogado.id;
  
  const isLocked = (temDono && !souDono && !isAdmin) || 
                   ((os?.status === 'finalizado' || os?.status === 'aguardando_aprovacao') && !isAdmin);

  useEffect(() => {
    carregar();
    if(isAdmin) carregarUsuarios();
  }, [id]);

  async function carregar() {
    if (!id) return;
    const dados = await window.api.getOSDetail(Number(id));
    if (dados) {
      setOs(dados);
      setRelatorio(dados.relatorio_tecnico || '');
      setValor(dados.valor_total || 0);
    }
  }

  async function carregarUsuarios() {
    const users = await window.api.getUsuarios();
    setUsuarios(users);
  }

  async function assumirServico() {
    const msg = temDono 
        ? `Esta OS já pertence a ${os?.nome_tecnico}. Deseja puxar a responsabilidade para você?`
        : 'Deseja assumir esta OS?';
        
    if(confirm(msg)) {
        await window.api.assumirOS(Number(id), usuarioLogado.id);
        carregar();
    }
  }

  async function transferirPara(novoTecnicoId: string) {
    if(!novoTecnicoId) return;
    await window.api.transferirOS(Number(id), Number(novoTecnicoId));
    carregar();
  }

  async function salvarDados(novoStatus?: string) {
    const statusFinal = novoStatus || os?.status || 'aberto';
    
    if (statusFinal === 'finalizado' && valor <= 0) return alert('Informe o valor para finalizar.');

    await window.api.updateOS({
      id: os!.id!,
      relatorio,
      valor,
      status: statusFinal
    });
    
    if(novoStatus) carregar();
    else alert('Salvo com sucesso!');
  }

  async function mudarPrioridade(p: string) { await window.api.updatePrioridade(Number(id), p); carregar(); }
  async function mudarEtapa(e: string) { await window.api.updateEtapa(Number(id), e); carregar(); }

  if (!os) return <div>Carregando...</div>;

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 overflow-auto flex flex-col">
        
        <div className="bg-white border-b px-8 py-4 flex justify-between items-center no-print">
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/ordens-servico')} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ArrowLeft size={20}/></button>
                <div className="h-8 w-px bg-gray-200"></div>
                <h1 className="font-bold text-gray-700 flex items-center gap-2">
                    OS #{os.id}
                    {os.prioridade === 'urgente' && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded font-bold animate-pulse">URGENTE</span>}
                </h1>
            </div>

            <div className="flex items-center gap-3">
                <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-50 border rounded-lg text-sm font-medium transition-colors">
                    <Printer size={18}/> <span className="hidden sm:inline">Imprimir</span>
                </button>
                
                {!isLocked && os.status !== 'finalizado' && (
                    <button 
                        onClick={() => salvarDados()} 
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-200 transition-all"
                    >
                        <Save size={18}/> Salvar
                    </button>
                )}
            </div>
        </div>

        <div className="p-8 max-w-6xl mx-auto w-full">
            
            {isLocked && temDono && !isAdmin && (
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg flex items-center justify-between mb-6 no-print">
                    <div className="flex items-center gap-3 text-yellow-800">
                        <Briefcase size={24}/>
                        <div>
                            <p className="font-bold">Modo de Visualização</p>
                            <p className="text-sm">Esta OS está sob responsabilidade de <strong>{os.nome_tecnico}</strong>. Você não pode editar.</p>
                        </div>
                    </div>
                    <button onClick={assumirServico} className="bg-white border border-yellow-300 text-yellow-700 px-4 py-2 rounded font-bold text-sm hover:bg-yellow-100">
                        Puxar OS para mim
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border print-area">
                        <h3 className="text-xs font-bold text-gray-400 uppercase mb-4">Dados do Cliente</h3>
                        <div className="space-y-1">
                            <p className="text-lg font-bold text-gray-800">{os.nome_cliente}</p>
                            <p className="text-gray-500">{os.telefone_cliente}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6 no-print">
                        
                        <div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">
                                <User size={14}/> Técnico Responsável
                            </h3>
                            
                            {!temDono ? (
                                <button onClick={assumirServico} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 font-bold hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all">
                                    + Assumir OS
                                </button>
                            ) : (
                                <div className="bg-gray-50 p-3 rounded-lg border flex flex-col gap-3">
                                    <div className="flex items-center gap-2 font-bold text-gray-700">
                                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                        {os.nome_tecnico}
                                    </div>
                                    
                                    {isAdmin && (
                                        <div className="flex items-center gap-2 pt-3 border-t">
                                            <span className="text-xs text-gray-400">Transferir:</span>
                                            <select 
                                                className="text-xs border rounded p-1 flex-1 outline-none"
                                                onChange={(e) => transferirPara(e.target.value)}
                                                value=""
                                            >
                                                <option value="" disabled>Selecionar...</option>
                                                {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
                                            </select>
                                        </div>
                                    )}

                                    {souDono && (
                                        <select 
                                            value={os.etapa_pessoal || 'fila'} 
                                            onChange={e => mudarEtapa(e.target.value)}
                                            className="w-full text-xs bg-white border rounded p-2 outline-none font-medium text-blue-600"
                                        >
                                            <option value="fila">📋 Na Fila</option>
                                            <option value="bancada">🔧 Na Bancada</option>
                                            <option value="aguardando">📦 Aguardando Peça</option>
                                        </select>
                                    )}
                                </div>
                            )}
                        </div>

                        {isAdmin && (
                            <div>
                                <h3 className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-2">
                                    <Flame size={14}/> Prioridade
                                </h3>
                                <div className="flex gap-2">
                                    {['normal', 'importante', 'urgente'].map(p => (
                                        <button 
                                            key={p}
                                            onClick={() => mudarPrioridade(p)}
                                            className={`flex-1 py-2 rounded text-xs font-bold capitalize transition-colors
                                                ${os.prioridade === p 
                                                    ? (p === 'urgente' ? 'bg-red-500 text-white' : p === 'importante' ? 'bg-orange-400 text-white' : 'bg-blue-500 text-white') 
                                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    
                    <div className="bg-white p-8 rounded-xl shadow-sm border print-area min-h-[500px]">
                        <div className="mb-6 pb-6 border-b border-dashed">
                            <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Descrição do Problema</h3>
                            <p className="text-gray-800 text-lg leading-relaxed">{os.descricao_problema}</p>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Relatório Técnico / Serviços</h3>
                            <textarea
                                disabled={isLocked}
                                className={`w-full h-64 p-4 rounded-lg outline-none resize-none text-gray-700 leading-relaxed
                                    ${isLocked ? 'bg-gray-50' : 'bg-white border-2 border-gray-100 focus:border-blue-500'}`}
                                placeholder={isLocked ? "Aguardando preenchimento..." : "Descreva os procedimentos realizados..."}
                                value={relatorio}
                                onChange={e => setRelatorio(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end items-center gap-4 pt-6 border-t">
                            <span className="text-gray-500 font-medium">Valor Total do Serviço</span>
                            <div className="flex items-center gap-1">
                                <span className="text-gray-400">R$</span>
                                <input 
                                    disabled={isLocked}
                                    type="number" 
                                    className={`w-32 text-3xl font-bold text-right outline-none
                                        ${isLocked ? 'bg-transparent text-gray-800' : 'text-blue-600 border-b border-gray-200 focus:border-blue-500'}`}
                                    value={valor}
                                    onChange={e => setValor(Number(e.target.value))}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm border flex justify-between items-center no-print">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Status Atual:</span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${os.status === 'finalizado' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                {os.status.replace('_', ' ')}
                            </span>
                        </div>

                        <div className="flex gap-3">
                            {!isAdmin && !isLocked && os.status !== 'aguardando_aprovacao' && (
                                <button onClick={() => salvarDados('aguardando_aprovacao')} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2">
                                    <ShieldAlert size={18}/> Solicitar Aprovação
                                </button>
                            )}

                            {isAdmin && os.status === 'aguardando_aprovacao' && (
                                <>
                                    <button onClick={() => salvarDados('em_andamento')} className="bg-red-100 text-red-700 px-4 py-2 rounded-lg font-bold hover:bg-red-200 border border-red-200">
                                        Rejeitar
                                    </button>
                                    <button onClick={() => salvarDados('finalizado')} className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 flex items-center gap-2">
                                        <Check size={18}/> Aprovar e Finalizar
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
      </main>
    </div>
  );
}