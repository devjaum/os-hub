import { useEffect, useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { TrendingUp, AlertCircle, CheckCircle, DollarSign, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { IDashboardStats } from '../interface';
import React from 'react';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const [stats, setStats] = useState<IDashboardStats | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    carregarDados();
  }, []);

  async function carregarDados() {
    const dados = await window.api.getDashboardStats();
    setStats(dados);
  }

  function irParaUrgentes() {
    navigate('/ordens-servico', { state: { filtro: 'urgente' } });
  }

  async function gerarRelatorio() {
    const res = await window.api.exportRelatorio();
    
    if (res.sucesso) {
      alert(`Relatório salvo com sucesso em:\n${res.caminho}`);
    } else if (res.erro !== 'Cancelado pelo usuário') {
      alert(`Erro: ${res.erro}`);
    }
  }

  const dadosGrafico = stats?.grafico.map((item, index) => ({
    name: `OS #${index + 1}`, 
    valor: item.valor_total
  })).reverse() || [];

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8 overflow-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Visão Geral</h1>
          <p className="text-gray-500">Acompanhe o desempenho da sua assistência</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Receita Total" 
            value={stats?.receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} 
            icon={DollarSign} 
            color="bg-green-500" 
          />
          <StatCard 
            title="OS Pendentes" 
            value={stats?.pendentes} 
            icon={AlertCircle} 
            color="bg-yellow-500" 
          />
          <StatCard 
            title="Total de Serviços" 
            value={stats?.totalOS} 
            icon={Activity} 
            color="bg-blue-500" 
          />
           <StatCard 
            title="Eficiência" 
            value= {`${stats?.eficiencia}%`}
            icon={CheckCircle} 
            color="bg-purple-500" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-500"/> Últimos Faturamentos
            </h3>
            
            <div className="h-64">
              {dadosGrafico.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dadosGrafico}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip 
                      formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Valor']}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="valor" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  Sem dados suficientes para gerar gráfico.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Acesso Rápido</h3>
            <div className="space-y-3">
               <button 
                  onClick={irParaUrgentes}
                  className="w-full text-left p-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-100 transition-colors flex items-center gap-3 group"
               >
                  <div className="w-2 h-2 rounded-full bg-red-500 group-hover:animate-pulse"></div>
                  <span className="text-sm font-medium text-red-700">Ver Pendências Urgentes</span>
               </button>
               <button 
                  onClick={gerarRelatorio}
                  className="w-full text-left p-3 rounded-lg bg-green-50 hover:bg-green-100 border border-green-100 transition-colors flex items-center gap-3"
               >
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium text-green-700">Exportar Relatório Mensal</span>
               </button>
               <div className="pt-4 border-t mt-4">
                  <p className="text-xs text-gray-400">Dica: Mantenha as OS atualizadas para que os gráficos reflitam a realidade.</p>
               </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}