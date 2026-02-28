import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './TabelaPrecos.css';

const TabelaPrecos = ({ onSelectItem, selectedItems = [] }) => {
  const [tabelas, setTabelas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState({ especialidade: 'todos', tipo: 'todos' });
  const [novaTabela, setNovaTabela] = useState({ nome: '', descricao: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    carregarTabelas();
  }, []);

  const carregarTabelas = async () => {
    setLoading(true);
    try {
      const response = await api.get('/tabelas/ativas');
      setTabelas(response.data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar tabelas de preços');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCriarTabela = async () => {
    if (!novaTabela.nome) {
      alert('Nome da tabela é obrigatório');
      return;
    }

    try {
      const response = await api.post('/tabelas', novaTabela);
      setTabelas([...tabelas, response.data]);
      setNovaTabela({ nome: '', descricao: '' });
      setShowForm(false);
    } catch (err) {
      alert('Erro ao criar tabela: ' + err.response?.data?.message);
    }
  };

  const handleAddItem = async (tabelaId, item) => {
    try {
      const response = await api.post(`/tabelas/${tabelaId}/itens`, item);
      carregarTabelas(); // Recarregar para atualizar
    } catch (err) {
      alert('Erro ao adicionar item: ' + err.response?.data?.message);
    }
  };

  const toggleItemSelecionado = (item, tabelaNome) => {
    if (onSelectItem) {
      const itemCompleto = {
        ...item,
        tabela: tabelaNome,
        valorOriginal: item.valor
      };
      onSelectItem(itemCompleto);
    }
  };

  const filtrarItens = (itens) => {
    return itens.filter(item => {
      if (filtro.especialidade !== 'todos' && item.especialidade !== filtro.especialidade && item.especialidade !== 'ambos') {
        return false;
      }
      if (filtro.tipo !== 'todos' && item.tipo !== filtro.tipo) {
        return false;
      }
      return true;
    });
  };

  return (
    <div className="tabela-precos-container">
      <div className="tabela-header">
        <h3>💰 Tabela de Preços</h3>
        <div className="header-actions">
          <button 
            className="btn-secondary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancelar' : '+ Nova Tabela'}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Formulário nova tabela */}
      {showForm && (
        <div className="nova-tabela-form">
          <input
            type="text"
            placeholder="Nome da tabela (ex: Tabela Padrão)"
            value={novaTabela.nome}
            onChange={(e) => setNovaTabela({...novaTabela, nome: e.target.value})}
          />
          <input
            type="text"
            placeholder="Descrição (opcional)"
            value={novaTabela.descricao}
            onChange={(e) => setNovaTabela({...novaTabela, descricao: e.target.value})}
          />
          <button className="btn-primary" onClick={handleCriarTabela}>
            Criar Tabela
          </button>
        </div>
      )}

      {/* Filtros */}
      <div className="filtros">
        <select 
          value={filtro.especialidade} 
          onChange={(e) => setFiltro({...filtro, especialidade: e.target.value})}
        >
          <option value="todos">Todas especialidades</option>
          <option value="odontologia">🦷 Odontologia</option>
          <option value="psicologia">🧠 Psicologia</option>
        </select>

        <select 
          value={filtro.tipo} 
          onChange={(e) => setFiltro({...filtro, tipo: e.target.value})}
        >
          <option value="todos">Todos os tipos</option>
          <option value="consulta">Consultas</option>
          <option value="procedimento">Procedimentos</option>
          <option value="pacote">Pacotes</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Carregando...</div>
      ) : (
        <div className="tabelas-list">
          {tabelas.map(tabela => (
            <div key={tabela._id} className="tabela-card">
              <div className="tabela-title">
                <h4>{tabela.nome}</h4>
                <span className="tabela-descricao">{tabela.descricao}</span>
              </div>

              <div className="itens-grid">
                {filtrarItens(tabela.itens).map(item => {
                  const isSelected = selectedItems.some(
                    si => si.codigo === item.codigo && si.tabela === tabela.nome
                  );
                  
                  return (
                    <div 
                      key={item._id} 
                      className={`item-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleItemSelecionado(item, tabela.nome)}
                    >
                      <div className="item-header">
                        <span className="item-codigo">{item.codigo}</span>
                        <span className={`item-especialidade ${item.especialidade}`}>
                          {item.especialidade === 'odontologia' ? '🦷' : '🧠'}
                        </span>
                      </div>
                      <div className="item-descricao">{item.descricao}</div>
                      <div className="item-footer">
                        <span className="item-valor">R$ {item.valor.toFixed(2)}</span>
                        <span className="item-tipo">{item.tipo}</span>
                      </div>
                      {isSelected && <span className="check-icon">✓</span>}
                    </div>
                  );
                })}
              </div>

              {/* Formulário para adicionar item (admin) */}
              {false && ( // TODO: verificar permissão de admin
                <AddItemForm 
                  tabelaId={tabela._id} 
                  onAddItem={handleAddItem}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Componente interno para adicionar itens
const AddItemForm = ({ tabelaId, onAddItem }) => {
  const [item, setItem] = useState({
    codigo: '',
    descricao: '',
    tipo: 'procedimento',
    especialidade: 'ambos',
    valor: '',
    observacoes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddItem(tabelaId, {
      ...item,
      valor: parseFloat(item.valor)
    });
    setItem({
      codigo: '',
      descricao: '',
      tipo: 'procedimento',
      especialidade: 'ambos',
      valor: '',
      observacoes: ''
    });
  };

  return (
    <form className="add-item-form" onSubmit={handleSubmit}>
      <h5>Adicionar Item</h5>
      <div className="form-row">
        <input
          type="text"
          placeholder="Código"
          value={item.codigo}
          onChange={(e) => setItem({...item, codigo: e.target.value})}
          required
        />
        <input
          type="text"
          placeholder="Descrição"
          value={item.descricao}
          onChange={(e) => setItem({...item, descricao: e.target.value})}
          required
        />
      </div>
      <div className="form-row">
        <select
          value={item.tipo}
          onChange={(e) => setItem({...item, tipo: e.target.value})}
        >
          <option value="consulta">Consulta</option>
          <option value="procedimento">Procedimento</option>
          <option value="pacote">Pacote</option>
        </select>
        <select
          value={item.especialidade}
          onChange={(e) => setItem({...item, especialidade: e.target.value})}
        >
          <option value="ambos">Ambos</option>
          <option value="odontologia">Odontologia</option>
          <option value="psicologia">Psicologia</option>
        </select>
      </div>
      <div className="form-row">
        <input
          type="number"
          step="0.01"
          min="0"
          placeholder="Valor R$"
          value={item.valor}
          onChange={(e) => setItem({...item, valor: e.target.value})}
          required
        />
        <input
          type="text"
          placeholder="Observações"
          value={item.observacoes}
          onChange={(e) => setItem({...item, observacoes: e.target.value})}
        />
      </div>
      <button type="submit" className="btn-primary">Adicionar</button>
    </form>
  );
};

export default TabelaPrecos;