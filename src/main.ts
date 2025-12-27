import { app, BrowserWindow, ipcMain, dialog, Menu } from 'electron';
import * as fs from 'fs';
import path from 'node:path';
import started from 'electron-squirrel-startup';

import db, { iniciarBanco } from './backend/database';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {

  iniciarBanco();

  ipcMain.handle('update-cliente', (event, cliente) => {
    try {
      const stmt = db.prepare(`
        UPDATE clientes 
        SET nome = @nome, documento = @documento, telefone = @telefone, endereco = @endereco
        WHERE id = @id
      `);
      stmt.run(cliente);
      return { sucesso: true };
    } catch (error) {
      console.error(error);
      return { sucesso: false, erro: 'Erro ao atualizar' };
    }
  });

  ipcMain.handle('login-sistema', async (event, args) => {
    const { email, senha } = args;

    try {
      const stmt = db.prepare('SELECT * FROM usuarios WHERE email = ?');
      const usuario = stmt.get(email) as any;

      if (!usuario) {
        return { sucesso: false, mensagem: 'E-mail não encontrado.' };
      }

      if (usuario.senha !== senha) {
        return { sucesso: false, mensagem: 'Senha incorreta.' };
      }

      return { 
        sucesso: true, 
        usuario: { id: usuario.id, nome: usuario.nome, cargo: usuario.cargo } 
      };

    } catch (erro) {
      console.error(erro);
      return { sucesso: false, mensagem: 'Erro interno no banco de dados.' };
    }
  });

  ipcMain.handle('get-clientes', () => {
    try {
      const stmt = db.prepare('SELECT * FROM clientes ORDER BY nome DESC');
      return stmt.all(); // Retorna um array de clientes
    } catch (error) {
      console.error(error);
      return [];
    }
  });

  ipcMain.handle('add-cliente', (event, cliente) => {
    try {
      const stmt = db.prepare(`
        INSERT INTO clientes (nome, telefone, documento, endereco)
        VALUES (@nome, @telefone, @documento, @endereco)
      `);
      const info = stmt.run(cliente);
      return { sucesso: true, id: info.lastInsertRowid };
    } catch (error) {
      console.error(error);
      return { sucesso: false, erro: 'Erro ao salvar cliente' };
    }
  });

  ipcMain.handle('delete-cliente', (event, id) => {
      try {
          const stmt = db.prepare('DELETE FROM clientes WHERE id = ?');
          stmt.run(id);
          return { sucesso: true };
      } catch (error) {
          return { sucesso: false };
      }
  });

  ipcMain.handle('get-os', () => {
    try {
      const stmt = db.prepare(`
        SELECT 
          os.*, 
          c.nome as nome_cliente,
          u.nome as nome_tecnico
        FROM ordens_servico os
        INNER JOIN clientes c ON os.cliente_id = c.id
        LEFT JOIN usuarios u ON os.tecnico_id = u.id
        ORDER BY 
          CASE WHEN os.prioridade = 'urgente' THEN 1 
              WHEN os.prioridade = 'importante' THEN 2 
              ELSE 3 END,
          os.data_abertura DESC
     `);
      return stmt.all();
    } catch (error) {
      console.error(error);
      return [];
    }
  });

  ipcMain.handle('create-os', (event, dados) => {
    try {
      const stmt = db.prepare(`
        INSERT INTO ordens_servico (cliente_id, descricao_problema, status, data_abertura)
        VALUES (@cliente_id, @descricao_problema, 'aberto', CURRENT_TIMESTAMP)
      `);
      stmt.run(dados);
      return { sucesso: true };
    } catch (error) {
      console.error(error);
      return { sucesso: false, erro: 'Erro ao criar OS' };
    }
  });

  ipcMain.handle('get-os-detail', (event, id) => {
    try {
      const stmt = db.prepare(`
        SELECT 
          os.*, 
          c.nome as nome_cliente, c.telefone as telefone_cliente,
          u.nome as nome_tecnico
        FROM ordens_servico os
        INNER JOIN clientes c ON os.cliente_id = c.id
        LEFT JOIN usuarios u ON os.tecnico_id = u.id
        WHERE os.id = ?
      `)
      return stmt.get(id);
    } catch (error) {
      console.error(error);
      return null;
    }
  });

  ipcMain.handle('update-os', (event, dados) => {
    try {
      const stmt = db.prepare(`
        UPDATE ordens_servico 
        SET relatorio_tecnico = @relatorio, 
            valor_total = @valor, 
            status = @status,
            data_fechamento = CASE WHEN @status = 'finalizado' THEN CURRENT_TIMESTAMP ELSE data_fechamento END
        WHERE id = @id
      `);
      stmt.run(dados);
      return { sucesso: true };
    } catch (error) {
      console.error(error);
      return { sucesso: false };
    }
  });

  ipcMain.handle('get-usuarios', () => {
    return db.prepare('SELECT id, nome, email, cargo FROM usuarios').all();
  });

  ipcMain.handle('add-usuario', (event, usuario) => {
      try {
          const stmt = db.prepare(`
              INSERT INTO usuarios (nome, email, senha, cargo)
              VALUES (@nome, @email, @senha, @cargo)
          `);
          stmt.run(usuario);
          return { sucesso: true };
      } catch (e) {
          return { sucesso: false, erro: 'Email já existe' };
      }
  });

  ipcMain.handle('delete-usuario', (event, id) => {
      db.prepare('DELETE FROM usuarios WHERE id = ?').run(id);
      return { sucesso: true };
  });

  ipcMain.handle('get-dashboard-stats', () => {
    try {
      const totalOS = db.prepare('SELECT count(*) as total FROM ordens_servico').get() as any;
      const abertas = db.prepare("SELECT count(*) as total FROM ordens_servico WHERE status != 'finalizado'").get() as any; // Considera aberto e em_andamento
      const finalizadas = db.prepare("SELECT count(*) as total FROM ordens_servico WHERE status = 'finalizado'").get() as any;
      const receita = db.prepare("SELECT sum(valor_total) as total FROM ordens_servico WHERE status = 'finalizado'").get() as any;
      
      let eficiencia = 0;
      if (totalOS.total > 0) {
          eficiencia = (finalizadas.total / totalOS.total) * 100;
      }

      const ultimasVendas = db.prepare(`
          SELECT data_fechamento, valor_total 
          FROM ordens_servico 
          WHERE status = 'finalizado' 
          ORDER BY data_fechamento DESC 
          LIMIT 10
      `).all();

      return {
        totalOS: totalOS.total,
        pendentes: abertas.total,
        receitaTotal: receita.total || 0,
        eficiencia: Math.round(eficiencia),
        grafico: ultimasVendas
      };
    } catch (error) {
      console.error(error);
      return { totalOS: 0, pendentes: 0, receitaTotal: 0, eficiencia: 0, grafico: [] };
    }
});

  ipcMain.handle('assumir-os', (event, { id, tecnico_id }) => {
    db.prepare("UPDATE ordens_servico SET tecnico_id = ?, etapa_pessoal = 'fila' WHERE id = ?").run(tecnico_id, id);
    return { sucesso: true };
  });

  ipcMain.handle('update-etapa', (event, { id, etapa }) => {
    db.prepare('UPDATE ordens_servico SET etapa_pessoal = ? WHERE id = ?').run(etapa, id);
    return { sucesso: true };
  });

  ipcMain.handle('update-prioridade', (event, { id, prioridade }) => {
    db.prepare('UPDATE ordens_servico SET prioridade = ? WHERE id = ?').run(prioridade, id);
    return { sucesso: true };
  });

  ipcMain.handle('transferir-os', (event, { id, tecnico_id }) => {
    db.prepare("UPDATE ordens_servico SET tecnico_id = ?, etapa_pessoal = 'fila' WHERE id = ?").run(tecnico_id, id);
    return { sucesso: true };
  });

  ipcMain.handle('export-relatorio', async () => {
    try {
      const dados = db.prepare(`
        SELECT 
          os.id, 
          c.nome as cliente, 
          os.descricao_problema, 
          os.valor_total, 
          os.data_fechamento 
        FROM ordens_servico os
        JOIN clientes c ON os.cliente_id = c.id
        WHERE os.status = 'finalizado'
        AND strftime('%Y-%m', os.data_fechamento) = strftime('%Y-%m', 'now')
      `).all() as any[];

      if (dados.length === 0) return { sucesso: false, erro: 'Nenhuma OS finalizada neste mês.' };

      const cabecalho = "ID,Cliente,Problema,Valor(R$),Data Fechamento\n";
      const linhas = dados.map(d => {
        const descLimpa = d.descricao_problema.replace(/(\r\n|\n|\r)/gm, " ");
        const dataFormatada = new Date(d.data_fechamento).toLocaleDateString('pt-BR');
        return `${d.id},"${d.cliente}","${descLimpa}",${d.valor_total},"${dataFormatada}"`;
      }).join("\n");

      const conteudoCSV = cabecalho + linhas;

      const { filePath } = await dialog.showSaveDialog({
        title: 'Salvar Relatório Mensal',
        defaultPath: `Relatorio_Mensal_${new Date().toISOString().split('T')[0]}.csv`,
        filters: [{ name: 'Arquivo CSV (Excel)', extensions: ['csv'] }]
      });

      if (filePath) {
        fs.writeFileSync(filePath, conteudoCSV, 'utf-8');
        return { sucesso: true, caminho: filePath };
      } else {
        return { sucesso: false, erro: 'Cancelado pelo usuário' };
      }

    } catch (error) {
      console.error(error);
      return { sucesso: false, erro: 'Erro ao gerar arquivo' };
    }
  });

  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1600,
    height: 1200,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      devTools: !app.isPackaged
    },
  });
  if(app.isPackaged) Menu.setApplicationMenu(null);
  mainWindow.setMenuBarVisibility(false);
  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', createWindow);

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
