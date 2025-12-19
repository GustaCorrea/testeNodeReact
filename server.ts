import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const app = express();
app.use(express.json());
app.use(cors());

// --- CONFIGURAÇÃO DO BANCO (Tudo aqui dentro) ---

// 1. Função para abrir conexão
async function openDb() {
  return open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });
}

// 2. Inicializar tabelas
async function initializeDb() {
    const db = await openDb();
    await db.exec(`
        CREATE TABLE IF NOT EXISTS developers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            knowsReact INTEGER
        )
    `);
    console.log("📂 Banco de dados pronto!");
}

// Inicializa o banco AGORA
initializeDb();

// --- ROTAS ---

app.get('/developers', async (req: Request, res: Response) => {
    const db = await openDb();
    const developers = await db.all('SELECT * FROM developers');
    return res.json(developers);
});

app.post('/developers', async (req: Request, res: Response) => {
    const { name, knowsReact } = req.body;
    const db = await openDb();
    
    // Convertendo boolean para numero (0 ou 1)
    const knowsReactNumber = knowsReact ? 1 : 0;

    await db.run(
        'INSERT INTO developers (name, knowsReact) VALUES (?, ?)', 
        [name, knowsReactNumber]
    );

    return res.status(201).json({ message: "Sucesso!" });
});

// Rota DELETE: Apagar um dev pelo ID
// O ":id" indica que vamos receber um número na URL
app.delete('/developers/:id', async (req: Request, res: Response) => {
    const id = req.params.id; // Pegamos o ID da URL
    const db = await openDb();

    // Comando SQL para deletar
    await db.run('DELETE FROM developers WHERE id = ?', [id]);

    return res.status(200).json({ message: "Desenvolvedor deletado com sucesso!" });
});

// Rota PUT: Atualizar um dev existente
app.put('/developers/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    const { name, knowsReact } = req.body; // Recebe os dados novos
    const db = await openDb();

    // Atualiza no banco
    // SET name = ?, knowsReact = ? -> Define os novos valores
    // WHERE id = ? -> Garante que só altera aquele dev específico
    await db.run(
        'UPDATE developers SET name = ?, knowsReact = ? WHERE id = ?',
        [name, knowsReact ? 1 : 0, id]
    );

    return res.json({ message: "Dados atualizados com sucesso!" });
});

// --- LIGAR ---
app.listen(3333, () => {
    console.log(" Servidor rodando em http://localhost:3333");
});