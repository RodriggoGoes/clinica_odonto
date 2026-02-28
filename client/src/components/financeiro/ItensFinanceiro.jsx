import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import './ItensFinanceiro.css';

const ItensFinanceiro = ({ 
  pacienteId, 
  especialidade,
  itensSelecionados, 
  onItensChange,
  formaPagamento,
  onFormaPagamentoChange,
  parcelas,
  onParcelasChange
}) => {
  const [tabelaItens, setTabelaItens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busca, setBusca] = useState('');

  useEffect(() => {
    carregarItensTabela();
  }, [especialidade]);

  const carregarItensTabela = async () => {
    setLoading(true);
    console.log('🔄 Carregando itens da tabela...');
    try {
        console.log('📤 Fazendo requisição para /tabelas/ativas');
        console.log('🔑 Token:', localStorage.getItem('token'));
      const response = await api.get('/tabelas/ativas');
      console.log('📥 Resposta recebida:', response.data);
      // Filtrar itens por especialidade
      const todosItens = response.data.flatMap(tabela => 
        tabela.itens
          .filter(item => item.ativo && (item.especialidade === especialidade || item.especialidade === 'ambos'))
          .map(item => ({
            ...item,
            tabelaNome: tabela.nome
          }))
      );
       console.log(`✅ ${todosItens.length} itens carregados`);
      setTabelaItens(todosItens);
    } catch (error) {
      console.error('Erro ao carregar tabela:', error);
    } finally {
      setLoading(false);
    }
  };

  const adicionarItem = (item) => {
    const novoItem = {
      ...item,
      quantidade: 1,
      desconto: 0,
      valorTotal: item.valor
    };
    onItensChange([...itensSelecionados, novoItem]);
  };

  const removerItem = (index) => {
    const novosItens = itensSelecionados.filter((_, i) => i !== index);
    onItensChange(novosItens);
  };

  const atualizarQuantidade = (index, quantidade) => {
    const novosItens = [...itensSelecionados];
    novosItens[index].quantidade = quantidade;
    novosItens[index].valorTotal = 
      (novosItens[index].valor - novosItens[index].desconto) * quantidade;
    onItensChange(novosItens);
  };

  const atualizarDesconto = (index, desconto) => {
    const novosItens = [...itensSelecionados];
    novosItens[index].desconto = desconto;
    novosItens[index].valorTotal = 
      (novosItens[index].valor - desconto) * novosItens[index].quantidade;
    onItensChange(novosItens);
  };

  const calcularTotal = () => {
    return itensSelecionados.reduce((acc, item) => acc + item.valorTotal, 0);
  };

  const itensFiltrados = tabelaItens.filter(item =>
    item.descricao.toLowerCase().includes(busca.toLowerCase()) ||
    item.codigo.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="itens-financeiro">
      <div className="financeiro-header">
        <h3>💰 Itens a Cobrar</h3>
        {pacienteId && <span className="paciente-info">Paciente selecionado</span>}
      </div>

      {/* Busca de itens */}
      <div className="busca-itens">
        <input
          type="text"
          placeholder="Buscar por código ou descrição..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {/* Lista de itens disponíveis */}
      <div className="itens-disponiveis">
        <h4>Itens Disponíveis</h4>
        {loading ? (
          <div className="loading">Carregando...</div>
        ) : (
          <div className="itens-grid">
            {itensFiltrados.map((item, index) => (
              <div key={index} className="item-card" onClick={() => adicionarItem(item)}>
                <span className="item-codigo">{item.codigo}</span>
                <span className="item-descricao">{item.descricao}</span>
                <span className="item-valor">R$ {item.valor.toFixed(2)}</span>
                <button className="btn-add">+</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Itens selecionados */}
      <div className="itens-selecionados">
        <h4>Itens Selecionados</h4>
        {itensSelecionados.length === 0 ? (
          <p className="empty-message">Nenhum item selecionado</p>
        ) : (
          <table className="tabela-itens">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Valor Unit.</th>
                <th>Qtd</th>
                <th>Desconto</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {itensSelecionados.map((item, index) => (
                <tr key={index}>
                  <td>{item.descricao}</td>
                  <td>R$ {item.valor.toFixed(2)}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      value={item.quantidade}
                      onChange={(e) => atualizarQuantidade(index, parseInt(e.target.value) || 1)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max={item.valor}
                      step="0.01"
                      value={item.desconto}
                      onChange={(e) => atualizarDesconto(index, parseFloat(e.target.value) || 0)}
                    />
                  </td>
                  <td>R$ {item.valorTotal.toFixed(2)}</td>
                  <td>
                    <button className="btn-remove" onClick={() => removerItem(index)}>❌</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="4"><strong>TOTAL</strong></td>
                <td><strong>R$ {calcularTotal().toFixed(2)}</strong></td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Forma de pagamento */}
      {itensSelecionados.length > 0 && (
        <div className="pagamento-section">
          <h4>Forma de Pagamento</h4>
          <div className="pagamento-opcoes">
            <select 
              value={formaPagamento} 
              onChange={(e) => onFormaPagamentoChange(e.target.value)}
            >
              <option value="">Selecione</option>
              <option value="dinheiro">💵 Dinheiro</option>
              <option value="cartao_credito">💳 Cartão de Crédito</option>
              <option value="cartao_debito">💳 Cartão de Débito</option>
              <option value="pix">📱 PIX</option>
              <option value="transferencia">🏦 Transferência</option>
            </select>

            {formaPagamento === 'cartao_credito' && (
              <div className="parcelas">
                <label>Parcelas:</label>
                <select value={parcelas} onChange={(e) => onParcelasChange(parseInt(e.target.value))}>
                  {[1,2,3,4,5,6,7,8,9,10,11,12].map(num => (
                    <option key={num} value={num}>{num}x</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ItensFinanceiro;