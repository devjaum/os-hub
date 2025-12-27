import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

const dbPath = path.join(app.getPath('userData'), 'database.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function iniciarBanco() {
  
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      cargo TEXT CHECK(cargo IN ('admin', 'tecnico', 'atendente')) NOT NULL,
      ativo INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      documento TEXT,
      telefone TEXT,
      endereco TEXT,
      data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ordens_servico (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      tecnico_id INTEGER,
      descricao_problema TEXT NOT NULL,
      relatorio_tecnico TEXT,
      status TEXT DEFAULT 'aberto', 
      prioridade TEXT DEFAULT 'normal',
      etapa_pessoal TEXT DEFAULT 'fila',
      valor_total REAL DEFAULT 0.0,
      data_abertura DATETIME DEFAULT CURRENT_TIMESTAMP,
      data_fechamento DATETIME,
      FOREIGN KEY(cliente_id) REFERENCES clientes(id),
      FOREIGN KEY(tecnico_id) REFERENCES usuarios(id)
    );
  `);


  try { db.exec("ALTER TABLE ordens_servico ADD COLUMN tecnico_id INTEGER REFERENCES usuarios(id)"); } catch (e) {}
  try { db.exec("ALTER TABLE ordens_servico ADD COLUMN prioridade TEXT DEFAULT 'normal'"); } catch (e) {}
  try { db.exec("ALTER TABLE ordens_servico ADD COLUMN etapa_pessoal TEXT DEFAULT 'fila'"); } catch (e) {}

  const stmt = db.prepare('SELECT count(*) as total FROM usuarios');
  const result = stmt.get() as { total: number };
  
  if (result.total === 0) {
    console.log('Criando usuário Admin padrão...');
    db.prepare(`
      INSERT INTO usuarios (nome, email, senha, cargo) 
      VALUES (?, ?, ?, ?)
    `).run('Administrador', 'admin@sistema.com', 'admin123', 'admin');
  }

  console.log('Banco de dados carregado em:', dbPath);
}

export default db;