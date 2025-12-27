export interface ICliente {
  id?: number;
  nome: string;
  documento: string;
  telefone: string;
  endereco: string;
}

export interface IOS {
  id?: number;
  cliente_id: number;
  nome_cliente?: string;
  descricao_problema: string;
  status: 'aberto' | 'em_andamento' | 'finalizado';
  data_abertura?: string;
  valor_total?: number;
  relatorio_tecnico?: string;
  telefone_cliente?: string;
  status: 'aberto' | 'em_andamento' | 'aguardando_aprovacao' | 'finalizado';
  tecnico_id?: number;
  nome_tecnico?: string;
  prioridade: 'urgente' | 'importante' | 'normal';
  etapa_pessoal: 'fila' | 'bancada' | 'peca';
}

export interface IDashboardStats {
  totalOS: number;
  pendentes: number;
  receitaTotal: number;
  grafico: { data_fechamento: string, valor_total: number }[];
  eficiencia: number;
}

export interface IElectronAPI {
  login: (email: string, senha: string) => Promise<any>;
  getClientes: () => Promise<ICliente[]>;
  addCliente: (cliente: ICliente) => Promise<any>;
  updateCliente: (cliente: ICliente) => Promise<any>;
  deleteCliente: (id: number) => Promise<any>;

  getOS: () => Promise<IOS[]>;
  createOS: (os: { cliente_id: number, descricao_problema: string }) => Promise<any>;

  getOSDetail: (id: number) => Promise<IOS>;
  updateOS: (dados: { id: number, relatorio: string, valor: number, status: string }) => Promise<any>;

  getUsuarios: () => Promise<any[]>;
  addUsuario: (usuario: any) => Promise<any>;
  deleteUsuario: (id: number) => Promise<any>;

  getDashboardStats: () => Promise<IDashboardStats>;

  assumirOS: (id: number, tecnico_id: number) => Promise<any>;
  updateEtapa: (id: number, etapa: string) => Promise<any>;
  updatePrioridade: (id: number, prioridade: string) => Promise<any>;

  transferirOS: (id: number, tecnico_id: number) => Promise<any>;

  exportRelatorio: () => Promise<any>;
}

