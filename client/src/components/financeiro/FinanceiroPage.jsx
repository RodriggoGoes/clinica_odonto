import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../../services/api';
import BaixaPagamentoModal from './BaixaPagamentoModal';
import TabelaPrecos from './TabelaPrecos';
import './FinanceiroPage.css';

const FinanceiroPage = () => {
  const [lancamentos, setLancamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resumo, setResumo] = useState({
    aReceber: 0,
    recebido: 0,
    atrasado: 0,
    total: 0
  });
  
  // Filtros
  const [filtros, setFiltros] = useState({
    status: 'todos',
    dataInicio: format(new Date().setDate(1), 'yyyy-MM-dd'), // Primeiro dia do mês
    dataFim: format(new Date(), 'yyyy-MM-dd'), // Hoje
    tipo: 'todos'
  });

  // Modal de baixa
  const [showBaixaModal, setShowBaixaModal] = useState(false);
  const [selectedLancamento, setSelectedLancamento] = useState(null);

  // Aba ativa
  const [activeTab, setActiveTab] = useState('lancamentos');

  useEffect(() => {
    carregarLancamentos();
  }, [filtros]);

  const carregarLancamentos = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtros.status !== 'todos') params.append('status', filtros.status);
      if (filtros.tipo !== 'todos') params.append('tipo', filtros.tipo);
      if (filtros.dataInicio) params.append('dataInicio', filtros.dataInicio);
      if (filtros.dataFim) params.append('dataFim', filtros.dataFim);

      const response = await api.get(`/financeiro?${params.toString()}`);
      setLancamentos(response.data);
      calcularResumo(response.data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar lançamentos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calcularResumo = (dados) => {
    const resumoCalc = dados.reduce((acc, lanc) => {
      if (lanc.status === 'pago') {
        acc.recebido += lanc.valorLiquido;
      } else if (lanc.status === 'pendente' || lanc.status === 'parcial') {
        const saldo = lanc.saldoDevedor || lanc.valorLiquido;
        acc.aReceber += saldo;
        
        // Verificar se está atrasado
        const vencimento = new Date(lanc.dataVencimento);
        if (vencimento < new Date()) {
          acc.atrasado += saldo;
        }
      }
      acc.total += lanc.valorLiquido;
      return acc;
    }, { aReceber: 0, recebido: 0, atrasado: 0, total: 0 });

    setResumo(resumoCalc);
  };

  const handleBaixarPagamento = (lancamento) => {
    setSelectedLancamento(lancamento);
    setShowBaixaModal(true);
  };

  const handleConfirmarBaixa = async (dadosPagamento) => {
    try {
      await api.post(`/financeiro/${selectedLancamento._id}/baixar`, dadosPagamento);
      setShowBaixaModal(false);
      carregarLancamentos();
    } catch (err) {
      alert('Erro ao registrar pagamento: ' + err.response?.data?.message);
    }
  };

  const formatarData = (data) => {
    return format(new Date(data), 'dd/MM/yyyy', { locale: ptBR });
  };

  const formatarMoeda = (valor) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'pago': return 'status-pago';
      case 'pendente': return 'status-pendente';
      case 'parcial': return 'status-parcial';
      case 'atrasado': return 'status-atrasado';
      case 'cancelado': return 'status-cancelado';
      default: return '';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'pago': return '✅ Pago';
      case 'pendente': return '⏳ Pendente';
      case 'parcial': return '🔄 Parcial';
      case 'atrasado': return '⚠️ Atrasado';
      case 'cancelado': return '❌ Cancelado';
      default: return status;
    }
  };

  return (
    <div className="financeiro-page">
      <div className="page-header">
        <h2>💰 Financeiro</h2>
        <div className="header-actions">
          <button 
            className="btn-primary"
            onClick={() => setActiveTab('tabela')}
          >
            📋 Gerenciar Tabela
          </button>
          <button className="btn-secondary">
            📊 Relatórios
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="financeiro-tabs">
        <button 
          className={`tab-btn ${activeTab === 'lancamentos' ? 'active' : ''}`}
          onClick={() => setActiveTab('lancamentos')}
        >
          📝 Lançamentos
        </button>
        <button 
          className={`tab-btn ${activeTab === 'tabela' ? 'active' : ''}`}
          onClick={() => setActiveTab('tabela')}
        >
          💰 Tabela de Preços
        </button>
        <button 
          className={`tab-btn ${activeTab === 'contratos' ? 'active' : ''}`}
          onClick={() => setActiveTab('contratos')}
        >
          📋 Contratos
        </button>
      </div>

      {activeTab === 'lancamentos' && (
        <>
          {/* Cards de Resumo */}
          <div className="resumo-cards">
            <div className="resumo-card atrasado">
              <div className="card-icon">⚠️</div>
              <div className="card-info">
                <span className="card-label">A Receber Atrasado</span>
                <span className="card-value">{formatarMoeda(resumo.atrasado)}</span>
              </div>
            </div>

            <div className="resumo-card pendente">
              <div className="card-icon">⏳</div>
              <div className="card-info">
                <span className="card-label">A Receber</span>
                <span className="card-value">{formatarMoeda(resumo.aReceber)}</span>
              </div>
            </div>

            <div className="resumo-card recebido">
              <div className="card-icon">✅</div>
              <div className="card-info">
                <span className="card-label">Recebido</span>
                <span className="card-value">{formatarMoeda(resumo.recebido)}</span>
              </div>
            </div>

            <div className="resumo-card total">
              <div className="card-icon">💰</div>
              <div className="card-info">
                <span className="card-label">Total</span>
                <span className="card-value">{formatarMoeda(resumo.total)}</span>
              </div>
            </div>
          </div>

          {/* Filtros */}
          <div className="filtros-card">
            <h4>🔍 Filtros</h4>
            <div className="filtros-grid">
              <div className="filtro-group">
                <label>Status</label>
                <select 
                  value={filtros.status}
                  onChange={(e) => setFiltros({...filtros, status: e.target.value})}
                >
                  <option value="todos">Todos</option>
                  <option value="pendente">Pendente</option>
                  <option value="pago">Pago</option>
                  <option value="parcial">Parcial</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div className="filtro-group">
                <label>Tipo</label>
                <select 
                  value={filtros.tipo}
                  onChange={(e) => setFiltros({...filtros, tipo: e.target.value})}
                >
                  <option value="todos">Todos</option>
                  <option value="consulta">Consulta</option>
                  <option value="procedimento">Procedimento</option>
                  <option value="pacote">Pacote</option>
                </select>
              </div>

              <div className="filtro-group">
                <label>Data Início</label>
                <input 
                  type="date" 
                  value={filtros.dataInicio}
                  onChange={(e) => setFiltros({...filtros, dataInicio: e.target.value})}
                />
              </div>

              <div className="filtro-group">
                <label>Data Fim</label>
                <input 
                  type="date" 
                  value={filtros.dataFim}
                  onChange={(e) => setFiltros({...filtros, dataFim: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* Tabela de Lançamentos */}
          <div className="lancamentos-table-container">
            {loading ? (
              <div className="loading">Carregando...</div>
            ) : error ? (
              <div className="error-message">{error}</div>
            ) : lancamentos.length === 0 ? (
              <div className="empty-state">
                <p>Nenhum lançamento encontrado</p>
              </div>
            ) : (
              <table className="lancamentos-table">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Paciente</th>
                    <th>Descrição</th>
                    <th>Vencimento</th>
                    <th>Valor</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {lancamentos.map(lanc => (
                    <tr key={lanc._id}>
                      <td>{formatarData(lanc.createdAt)}</td>
                      <td>
                        <strong>{lanc.paciente?.nome || 'N/I'}</strong>
                      </td>
                      <td>{lanc.descricao}</td>
                      <td>{formatarData(lanc.dataVencimento)}</td>
                      <td className="valor-cell">
                        {formatarMoeda(lanc.valorLiquido)}
                        {lanc.saldoDevedor > 0 && (
                          <small>Saldo: {formatarMoeda(lanc.saldoDevedor)}</small>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${getStatusClass(lanc.status)}`}>
                          {getStatusText(lanc.status)}
                        </span>
                        {lanc.estaAtrasado && (
                          <span className="atrasado-indicator" title="Atrasado">⚠️</span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          {lanc.status !== 'pago' && lanc.status !== 'cancelado' && (
                            <button 
                              className="btn-baixar"
                              onClick={() => handleBaixarPagamento(lanc)}
                              title="Registrar pagamento"
                            >
                              💰
                            </button>
                          )}
                          <button 
                            className="btn-ver"
                            title="Ver detalhes"
                          >
                            👁️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Totais */}
          {lancamentos.length > 0 && (
            <div className="totais-footer">
              <div className="total-item">
                <span>Total a Receber:</span>
                <strong>{formatarMoeda(resumo.aReceber)}</strong>
              </div>
              <div className="total-item">
                <span>Total Recebido:</span>
                <strong>{formatarMoeda(resumo.recebido)}</strong>
              </div>
              <div className="total-item destaque">
                <span>Saldo:</span>
                <strong>{formatarMoeda(resumo.recebido - resumo.aReceber)}</strong>
              </div>
            </div>
          )}
        </>
      )}

      {activeTab === 'tabela' && (
        <TabelaPrecos />
      )}

      {activeTab === 'contratos' && (
        <div className="em-construcao">
          <h3>📋 Módulo de Contratos</h3>
          <p>Em desenvolvimento...</p>
        </div>
      )}

      {/* Modal de Baixa */}
      {showBaixaModal && (
        <BaixaPagamentoModal
          lancamento={selectedLancamento}
          onClose={() => setShowBaixaModal(false)}
          onConfirm={handleConfirmarBaixa}
        />
      )}
    </div>
  );
};

export default FinanceiroPage;