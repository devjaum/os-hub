# OS Hub – Sistema de Gerenciamento de Assistência Técnica

Sistema desktop para gerenciamento de ordens de serviço, clientes e equipe técnica.

Aplicação nativa Windows desenvolvida com **Electron** e **SQLite**.

---

## Tecnologias

- **Runtime:** Electron  
- **Frontend:** React, TypeScript, Vite  
- **UI:** Tailwind CSS  
- **Database:** SQLite (better-sqlite3)  
- **Build:** Electron Forge  

---

## Funcionalidades

### Ordens de Serviço

- **Ciclo:** Abertura → Andamento → Aprovação → Finalização  
- **Responsabilidade:** Trava de edição por técnico responsável  
- **Prioridade:**  
  - Normal  
  - Importante  
  - Urgente  
  - Com indicadores visuais  
- **Organização:**  
  - Etapas personalizadas do técnico  
  - Fila  
  - Bancada  
  - Peça  
  - Teste  

### Controle de Acesso

- **Admin**
  - Controle total do sistema  
  - Gestão de usuários  
  - Aprovação de encerramentos  
  - Transferência de OS  
  - Relatórios  

- **Técnico**
  - Criação de OS  
  - Execução de OS  
  - Solicitação de encerramento  

### Relatórios

- Dashboard com KPIs:
  - Receita  
  - Pendências  
  - Eficiência  
- Exportação mensal em **CSV**  
- Layout de impressão **A4**, limpo e organizado  

---

## Instalação e Desenvolvimento

### Requisitos

- Node.js **LTS**
- Windows
- Visual Studio Build Tools (ferramentas C++)

### Instalação das dependências

```bash
npm install
```

### Compilação (.exe)

#### 1. Recompilar SQLite
 - Passo obrigatório para compatibilidade do módulo nativo com o Electron.
```bash
npx electron-rebuild -f -w better-sqlite3
```

#### 2. Build do aplicativo
```bash
npm run make
```
O instalador gerado estará na pasta `out/make/`.

### Estrutura de Arquivos
- `src/main.ts` - Backend (Processo Principal do Electron)
- `src/preload.ts` - Ponte entre Frontend e Backend
- `src/backend/database.ts` - Banco de Dados
- `src/pages` - Páginas do Frontend (React)
- `src/components` - Componentes reutilizáveis do Frontend
- `forge.config.ts` - Configuração do Electron Forge