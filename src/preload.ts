import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  login: (email, senha) => ipcRenderer.invoke('login-sistema', { email, senha }),
  
  getClientes: () => ipcRenderer.invoke('get-clientes'),
  addCliente: (cliente) => ipcRenderer.invoke('add-cliente', cliente),
  deleteCliente: (id) => ipcRenderer.invoke('delete-cliente', id),
  updateCliente: (c) => ipcRenderer.invoke('update-cliente', c),

  getOS: () => ipcRenderer.invoke('get-os'),
  createOS: (dados) => ipcRenderer.invoke('create-os', dados),

  getOSDetail: (id) => ipcRenderer.invoke('get-os-detail', id),
  updateOS: (dados) => ipcRenderer.invoke('update-os', dados),

  getUsuarios: () => ipcRenderer.invoke('get-usuarios'),
  addUsuario: (usuario) => ipcRenderer.invoke('add-usuario', usuario),
  deleteUsuario: (id) => ipcRenderer.invoke('delete-usuario', id),
  
  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),

  assumirOS: (id, tecnico_id) => ipcRenderer.invoke('assumir-os', { id, tecnico_id }),
  updateEtapa: (id, etapa) => ipcRenderer.invoke('update-etapa', { id, etapa }),
  updatePrioridade: (id, prioridade) => ipcRenderer.invoke('update-prioridade', { id, prioridade }),

  transferirOS: (id, tecnico_id) => ipcRenderer.invoke('transferir-os', { id, tecnico_id }),

  exportRelatorio: () => ipcRenderer.invoke('export-relatorio'),
});