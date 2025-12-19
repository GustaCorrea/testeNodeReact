import { useEffect, useState} from 'react';
import type { FormEvent } from 'react';
import './App.css';

interface Developer {
  id: number;
  name: string;
  knowsReact: boolean;
}

function App() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  
  // Estados do Formulário (Inputs)
  const [name, setName] = useState('');
  const [knowsReactInput, setKnowsReactInput] = useState(false);

  // 1. Buscar dados (GET)
  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    fetch('http://localhost:3333/developers')
      .then(response => response.json())
      .then(data => setDevelopers(data));
  }

  // 2. Enviar dados (POST)
  async function handleSubmit(event: FormEvent) {
    event.preventDefault(); // Evita que a página recarregue

    if (!name) return; // Não deixa enviar vazio

    // Manda pro Backend
    await fetch('http://localhost:3333/developers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, knowsReact: knowsReactInput })
    });

    // Limpa o formulário e recarrega a lista
    setName('');
    setKnowsReactInput(false);
    loadData(); 
  }

  // Função para deletar
  async function handleDelete(id: number) {
    // Pergunta de confirmação (opcional, mas recomendada)
    if (!confirm("Tem certeza que quer deletar esse dev?")) return;

    // Chama o Backend passando o ID na URL
    await fetch(`http://localhost:3333/developers/${id}`, {
      method: 'DELETE',
    });

    // Recarrega a lista para sumir com o deletado
    loadData();
  }
  // Função para "Promover" o dev (Editar)
  async function handlePromote(dev: Developer) {
    // Chama a rota PUT
    await fetch(`http://localhost:3333/developers/${dev.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
          name: dev.name, // Mantém o mesmo nome
          knowsReact: true // Força virar TRUE
      })
    });

    loadData(); // Recarrega a lista
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h1>🚜 Cadastro Desenvolvedores</h1>

      {/* --- FORMULÁRIO --- */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '20px', alignItems: 'center' }}>
        <input 
          type="text" 
          placeholder="Nome do Dev"
          value={name}
          onChange={e => setName(e.target.value)}
          style={{ padding: '8px', flex: 1 }}
        />
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={knowsReactInput}
            onChange={e => setKnowsReactInput(e.target.checked)}
          />
          Sabe React?
        </label>

        <button type="submit" style={{ padding: '8px 16px', background: '#367c2b', color: 'white', border: 'none', cursor: 'pointer' }}>
          Cadastrar
        </button>
      </form>

      <hr />

      {/* --- LISTA --- */}
      <ul style={{ padding: 0 }}>
        {developers.map(dev => (
          <li key={dev.id} style={{ 
            border: '1px solid #444', 
            margin: '10px 0', 
            padding: '10px', 
            listStyle: 'none',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center' // Para alinhar o botão no centro vertical
          }}>
            <div>
                <strong>{dev.name}</strong>
                <br />
                <span>{dev.knowsReact ? '✅ Sabe React' : '❌ Estudando'}</span>
            </div>

            <div style={{ display: 'flex', gap: '5px' }}>
                {/* Botão de Aprender (Só aparece se ele NÃO sabe React) */}
                {!dev.knowsReact && (
                    <button 
                        onClick={() => handlePromote(dev)}
                        style={{ background: '#367c2b', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}
                    >
                        ⬆️ Promover
                    </button>
                )}

                <button 
                    onClick={() => handleDelete(dev.id)} 
                    style={{ background: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}
                >
                    🗑️
                </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;