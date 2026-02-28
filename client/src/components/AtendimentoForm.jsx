import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format, isValid } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../services/api';
import AnamneseInfantilForm from './AnamneseInfantilForm';
import AnamneseAdultoForm from './AnamneseAdultoForm';
import FichaSinteseForm from './FichaSinteseForm';
import EvolucaoForm from './EvolucaoForm';
import OdontogramaDentes from './OdontogramaDentes';
import ItensFinanceiro from './financeiro/ItensFinanceiro';
import './AtendimentoForm.css';

const AtendimentoForm = () => {
  const { id, agendamentoId } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    data: new Date().toISOString().slice(0, 16),
    descricao: '',
    dentista: '',
    psicologa: '',
    odontograma: { procedimentos: [], planoTratamento: [] },
  });
  
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [selectedAgendamentoId, setAgendamentoId] = useState(agendamentoId || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [paciente, setPaciente] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const [isPacienteValid, setIsPacienteValid] = useState(false);
  const [activeTab, setActiveTab] = useState('atendimento');
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const [showFichaForm, setShowFichaForm] = useState(null);
  const [pacienteIdade, setPacienteIdade] = useState(null);
  const [tempFichasPsicologicas, setTempFichasPsicologicas] = useState([]);
  const [itensFinanceiro, setItensFinanceiro] = useState([]);
  const [formaPagamento, setFormaPagamento] = useState('');
  const [parcelas, setParcelas] = useState(1);

  // ========== EFEITOS ==========
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        setUserRole(decoded.role?.toLowerCase());
        setUserEmail(decoded.email);
      } catch (err) {
        console.error('Erro ao decodificar token:', err);
        setError('Erro ao verificar permissões do usuário.');
        navigate('/login');
      }
    } else {
      setError('Nenhum token encontrado. Faça login novamente.');
      navigate('/login');
    }
  }, [navigate]);

  const calcularIdade = (dataNascimento) => {
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  useEffect(() => {
    let isMounted = true;

    if (id && /^[0-9a-f]{24}$/.test(id)) {
      api
        .get(`/pacientes/${id}`)
        .then((response) => {
          if (isMounted && response.data) {
            setPaciente(response.data);
            setIsPacienteValid(true);
            setError(null);
            if (response.data.dataNascimento) {
              const idade = calcularIdade(response.data.dataNascimento);
              setPacienteIdade(idade);
            }
          } else if (isMounted) {
            setError('Paciente não encontrado. Por favor, busque um paciente válido.');
            setIsPacienteValid(false);
          }
        })
        .catch((err) => {
          if (isMounted) {
            console.error('Erro ao verificar paciente:', err);
            setError('Paciente não encontrado. Por favor, busque um paciente válido.');
            setIsPacienteValid(false);
          }
        });

      if (agendamentoId && /^[0-9a-f]{24}$/.test(agendamentoId)) {
        api
          .get(`/agendamentos/${agendamentoId}`)
          .then((response) => {
            if (isMounted && response.data) {
              if (response.data.paciente?._id === id && response.data.status === 'agendado') {
                setAgendamentoId(response.data._id);
                setFormData((prev) => ({
                  ...prev,
                  data: new Date(response.data.data).toISOString().slice(0, 16),
                }));
              } else {
                setError('Agendamento inválido ou não corresponde ao paciente.');
              }
            }
          })
          .catch((err) => {
            if (isMounted) {
              console.error('Erro ao buscar agendamento:', err);
              setError('Erro ao buscar agendamento. Verifique os dados no servidor.');
            }
          });
      } else {
        api
          .get('/agendamentos')
          .then((response) => {
            if (isMounted) {
              const agendamento = response.data.find((ag) => {
                if (!ag.paciente) return false;
                return ag.paciente._id === id && ag.status === 'agendado';
              });
              if (agendamento) {
                setAgendamentoId(agendamento._id);
                setFormData((prev) => ({
                  ...prev,
                  data: new Date(agendamento.data).toISOString().slice(0, 16),
                }));
              }
            }
          })
          .catch((err) => {
            if (isMounted) {
              console.error('Erro ao buscar agendamentos:', err);
              setError('Erro ao buscar agendamentos. Verifique os dados no servidor.');
            }
          });
      }
    } else {
      if (isMounted) {
        setError('Por favor, busque e selecione um paciente.');
        setIsPacienteValid(false);
      }
    }

    return () => {
      isMounted = false;
    };
  }, [id, agendamentoId]);

  // ========== FUNÇÕES DE BUSCA ==========
  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      const response = await api.get(`/pacientes/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.data.length > 0) {
        setPaciente(response.data[0]);
        setIsPacienteValid(true);
        setSearchError(null);
        setError(null);
        if (response.data[0].dataNascimento) {
          const idade = calcularIdade(response.data[0].dataNascimento);
          setPacienteIdade(idade);
        }
      } else {
        setPaciente(null);
        setIsPacienteValid(false);
        setSearchError('Paciente não encontrado.');
        setError('Paciente não encontrado. Por favor, tente novamente.');
      }
    } catch (err) {
      console.error('Erro ao buscar paciente:', err);
      setPaciente(null);
      setIsPacienteValid(false);
      setSearchError('Erro ao buscar paciente.');
      setError('Erro ao buscar paciente.');
    }
  };

  // ========== FUNÇÕES DO FORMULÁRIO ==========
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleOdontogramaChange = (e, index, field) => {
    const updatedOdontograma = { ...formData.odontograma };
    if (field === 'procedimentos') {
      updatedOdontograma.procedimentos[index][e.target.name] = e.target.value;
    } else if (field === 'planoTratamento') {
      updatedOdontograma.planoTratamento[index][e.target.name] = e.target.value;
    }
    setFormData({ ...formData, odontograma: updatedOdontograma });
  };

  const addProcedimento = () => {
    setFormData({
      ...formData,
      odontograma: {
        ...formData.odontograma,
        procedimentos: [...formData.odontograma.procedimentos, { dentes: [], procedimento: '', descricao: '' }],
      },
    });
  };

  const addPlanoTratamento = () => {
    setFormData({
      ...formData,
      odontograma: {
        ...formData.odontograma,
        planoTratamento: [...formData.odontograma.planoTratamento, { tratamentoSugerido: '', dente: '', valor: 0, quantidade: 1, valorTotal: 0 }],
      },
    });
  };

  // ========== FUNÇÕES DE FICHAS PSICOLÓGICAS ==========
  const handleFichaPsicologicaSubmit = async (fichaData) => {
    if (!paciente || !paciente._id) {
      setError('Selecione um paciente válido.');
      return;
    }

    try {
      console.log('📥 Dados recebidos do formulário:', fichaData);
      
      // Determinar o tipo baseado nos dados recebidos
      let tipo = '';
      if (fichaData.anamneseInfantil) tipo = 'AnamneseInfantil';
      else if (fichaData.anamneseAdulto) tipo = 'AnamneseAdulto';
      else if (fichaData.fichaSintese) tipo = 'FichaSintese';
      else if (fichaData.evolucao) tipo = 'Evolucao';

      const formattedData = {
        pacienteId: paciente._id,
        tipo: tipo,
        psicologa: formData.psicologa || userEmail || 'Psicóloga não informada',
        data: new Date().toISOString(),
        ...fichaData
      };

      console.log('📤 Enviando ficha psicológica:', formattedData);

      const response = await api.post('/fichasPsicologicas', formattedData);
      
      if (!response.data || !response.data._id) {
        throw new Error('Resposta do servidor inválida: ID da ficha não retornado.');
      }
      
      setTempFichasPsicologicas(prev => {
        const existe = prev.some(f => f._id === response.data._id);
        if (existe) {
          return prev;
        }
        return [...prev, response.data];
      });
      
      setSuccess('✅ Ficha psicológica registrada com sucesso!');
      setShowFichaForm(null);
      setError(null);
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
    } catch (err) {
      console.error('❌ Erro ao salvar ficha psicológica:', err);
      const errorMessage = err.response?.data?.message || 
                          err.message ||
                          'Erro ao salvar ficha psicológica. Verifique os dados e tente novamente.';
      setError(`❌ ${errorMessage}`);
    }
  };

  // ========== FUNÇÃO PARA CRIAR LANÇAMENTOS FINANCEIROS ==========
  const criarLancamentosFinanceiros = async (atendimentoId) => {
    if (itensFinanceiro.length === 0) return;

    try {
      const lancamentosPromises = itensFinanceiro.map(item => {
        return api.post('/financeiro', {
          paciente: paciente._id,
          atendimento: atendimentoId,
          tipo: item.tipo,
          descricao: `${item.descricao} - ${item.quantidade}x`,
          valorBruto: item.valor * item.quantidade,
          desconto: item.desconto * item.quantidade,
          valorLiquido: item.valorTotal,
          dataVencimento: new Date(),
          formaPagamento: formaPagamento,
          parcelas: formaPagamento === 'cartao_credito' ? { quantidade: parcelas } : undefined,
          registradoPor: userEmail
        });
      });

      await Promise.all(lancamentosPromises);
      console.log('✅ Lançamentos financeiros criados com sucesso');
    } catch (error) {
      console.error('❌ Erro ao criar lançamentos financeiros:', error);
      // Não vamos interromper o fluxo principal, apenas logar o erro
    }
  };

  // ========== SUBMIT DO ATENDIMENTO ==========
  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);

    if (!paciente || !paciente._id || !isPacienteValid) {
      setError('❌ Selecione um paciente válido.');
      return;
    }

    if (!formData.data || isNaN(new Date(formData.data).getTime())) {
      setError('❌ Data inválida.');
      return;
    }

    if (!formData.descricao || formData.descricao.trim() === '') {
      setError('❌ A descrição do atendimento é obrigatória.');
      return;
    }

    // Verificar se há procedimentos no odontograma (para dentistas)
    const temProcedimentos = userRole === 'dentista' && 
      formData.odontograma?.procedimentos?.length > 0;
    
    // Verificar se há fichas psicológicas (para psicólogas)
    const temFichas = tempFichasPsicologicas.length > 0;

    // Verificar se há itens financeiros
    const temItensFinanceiro = itensFinanceiro.length > 0;

    let mensagemConfirmacao = '';
    if (userRole === 'dentista') {
      mensagemConfirmacao = temProcedimentos 
        ? `Deseja salvar o atendimento com ${formData.odontograma.procedimentos.length} procedimento(s) odontológico(s)?`
        : 'Nenhum procedimento foi registrado no odontograma. Deseja continuar mesmo assim?';
    } else if (userRole === 'psicologa') {
      mensagemConfirmacao = temFichas 
        ? `Deseja salvar o atendimento com ${tempFichasPsicologicas.length} ficha(s) psicológica(s)?`
        : 'Nenhuma ficha psicológica foi adicionada. Deseja continuar mesmo assim?';
    }

    // Adicionar informação sobre itens financeiros
    if (temItensFinanceiro) {
      mensagemConfirmacao += `\n\n💰 Incluindo ${itensFinanceiro.length} item(ns) financeiro(s).`;
    }

    if (!window.confirm(mensagemConfirmacao)) {
      return;
    }

    const formattedData = new Date(formData.data).toISOString();

    // Preparar dados para envio
    const dataToSend = {
      data: formattedData,
      descricao: formData.descricao,
      dentista: userRole === 'dentista' ? formData.dentista : undefined,
      psicologa: userRole === 'psicologa' ? formData.psicologa : undefined,
    };

    // Adicionar odontograma se for dentista
    if (userRole === 'dentista') {
      dataToSend.odontograma = formData.odontograma;
    }

    // Adicionar fichas psicológicas se for psicóloga
    if (userRole === 'psicologa') {
      dataToSend.fichasPsicologicas = tempFichasPsicologicas.map(ficha => ficha._id);
    }

    try {
      console.log('📤 Enviando atendimento:', dataToSend);

      const response = await api.post(`/pacientes/${paciente._id}/atendimentos`, dataToSend);
      
      console.log('✅ Atendimento registrado:', response.data);

      // Criar lançamentos financeiros se houver itens
      if (itensFinanceiro.length > 0) {
        await criarLancamentosFinanceiros(response.data._id);
      }

      // Concluir agendamento se houver
      if (agendamentoId) {
        await api.put(`/agendamentos/${agendamentoId}`, { status: 'concluído' });
      }

      setSuccess('✅ Atendimento registrado com sucesso!');
      
      // Limpar formulário
      setFormData({
        data: new Date().toISOString().slice(0, 16),
        descricao: '',
        dentista: '',
        psicologa: '',
        odontograma: { procedimentos: [], planoTratamento: [] },
      });
      setAgendamentoId(null);
      setPaciente(null);
      setIsPacienteValid(false);
      setSearchQuery('');
      setPacienteIdade(null);
      setTempFichasPsicologicas([]);
      setItensFinanceiro([]);
      setFormaPagamento('');
      setParcelas(1);
      
      setTimeout(() => navigate('/listar-agendamentos'), 2000);
      
    } catch (err) {
      console.error('❌ Erro ao salvar atendimento:', err);
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Erro ao salvar atendimento. Verifique os dados e tente novamente.';
      setError(`❌ ${errorMessage}`);
    }
  };

  // ========== RENDERIZAÇÃO DAS FICHAS ==========
  const renderFichasPsicologicas = () => {
    if (!tempFichasPsicologicas.length) {
      return (
        <div className="empty-fichas">
          <p>Nenhuma ficha psicológica registrada nesta sessão.</p>
        </div>
      );
    }
    return (
      <div className="fichas-list">
        <h4>📋 Fichas Psicológicas Registradas (Sessão Atual)</h4>
        <div className="fichas-grid">
          {tempFichasPsicologicas.map((ficha) => (
            <div key={ficha._id} className="ficha-card">
              <div className="ficha-header">
                <span className="ficha-tipo">
                  {ficha.tipo === 'AnamneseInfantil' && '👶'}
                  {ficha.tipo === 'AnamneseAdulto' && '👤'}
                  {ficha.tipo === 'FichaSintese' && '📊'}
                  {ficha.tipo === 'Evolucao' && '📈'} {ficha.tipo}
                </span>
                <span className="ficha-data">
                  {isValid(new Date(ficha.dataCriacao))
                    ? format(new Date(ficha.dataCriacao), 'dd/MM/yyyy', { locale: ptBR })
                    : 'Data inválida'}
                </span>
              </div>
              <div className="ficha-body">
                <p><strong>Psicóloga:</strong> {ficha.psicologa || 'Não informado'}</p>
                
                {ficha.tipo === 'AnamneseInfantil' && ficha.anamneseInfantil && (
                  <>
                    <p><strong>Paciente:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.nome || 'Não informado'}</p>
                    <p><strong>Motivo:</strong> {ficha.anamneseInfantil.motivoConsulta || 'Não informado'}</p>
                  </>
                )}
                
                {ficha.tipo === 'AnamneseAdulto' && ficha.anamneseAdulto && (
                  <>
                    <p><strong>Paciente:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.nome || 'Não informado'}</p>
                    <p><strong>História:</strong> {ficha.anamneseAdulto.historiaDoencaAtual?.substring(0, 100)}...</p>
                  </>
                )}
                
                {ficha.tipo === 'FichaSintese' && ficha.fichaSintese && (
                  <>
                    <p><strong>Queixa:</strong> {ficha.fichaSintese.queixaCliente?.substring(0, 100)}...</p>
                    <p><strong>Sessões:</strong> {ficha.fichaSintese.dadosProcesso?.totalSessoes || '0'}</p>
                  </>
                )}
                
                {ficha.tipo === 'Evolucao' && ficha.evolucao && (
                  <>
                    <p><strong>Sessão:</strong> {ficha.evolucao.sessao || 'Não informado'}</p>
                    <p><strong>Evolução:</strong> {ficha.evolucao.evolucao?.substring(0, 100)}...</p>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ========== RENDERIZAÇÃO PRINCIPAL ==========
  return (
    <div className="AtendimentoForm">
      <div className="form-container">
        <h2>📋 Registrar Atendimento</h2>
        
        {!isPacienteValid && (
          <div className="paciente-search-section">
            <h3>🔍 Buscar Paciente</h3>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Digite o nome ou CPF do paciente"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  required
                  className="search-input"
                />
                <button type="submit" className="search-button">
                  🔍 Buscar
                </button>
              </div>
            </form>
            
            {searchError && <div className="error-message">{searchError}</div>}
            
            {paciente && !isPacienteValid && (
              <div className="paciente-preview">
                <div className="paciente-info">
                  <span className="paciente-nome">{paciente.nome}</span>
                  <span className="paciente-cpf">CPF: {paciente.cpf}</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setIsPacienteValid(true)}
                  className="confirm-button"
                >
                  ✓ Confirmar Seleção
                </button>
              </div>
            )}
          </div>
        )}

        {isPacienteValid && paciente && (
          <div className="atendimento-content">
            <div className="paciente-header">
              <div className="paciente-badge">
                <span className="paciente-id-label">ID:</span>
                <span className="paciente-id">{paciente._id}</span>
              </div>
              <div className="paciente-dados">
                <h3>{paciente.nome}</h3>
                <div className="paciente-tags">
                  <span className="tag">CPF: {paciente.cpf}</span>
                  {pacienteIdade !== null && (
                    <span className="tag">Idade: {pacienteIdade} anos</span>
                  )}
                </div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="atendimento-container">
              <div className="form-group">
                <label htmlFor="data">📅 Data e Hora do Atendimento:</label>
                <input
                  type="datetime-local"
                  id="data"
                  name="data"
                  value={formData.data}
                  onChange={handleChange}
                  required
                  className="form-control"
                />
              </div>

              {/* TABS */}
              <div className="tabs-container">
                <div className="tabs">
                  <button
                    type="button"
                    className={activeTab === 'atendimento' ? 'active' : ''}
                    onClick={() => setActiveTab('atendimento')}
                  >
                    📋 Atendimento
                  </button>
                  
                  {userRole === 'dentista' && (
                    <button
                      type="button"
                      className={activeTab === 'odontograma' ? 'active' : ''}
                      onClick={() => setActiveTab('odontograma')}
                    >
                      🦷 Odontograma
                    </button>
                  )}
                  
                  {userRole === 'psicologa' && (
                    <button
                      type="button"
                      className={activeTab === 'fichasPsicologicas' ? 'active' : ''}
                      onClick={() => setActiveTab('fichasPsicologicas')}
                    >
                      📋 Fichas Psicológicas
                    </button>
                  )}
                  
                  <button
                    type="button"
                    className={activeTab === 'financeiro' ? 'active' : ''}
                    onClick={() => setActiveTab('financeiro')}
                  >
                    💰 Financeiro
                  </button>
                </div>

                {/* CONTEÚDO DAS TABS */}

                {/* Tab Atendimento */}
                {activeTab === 'atendimento' && (
                  <div className="tab-content">
                    {userRole === 'dentista' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="descricao">📝 Descrição do Atendimento:</label>
                          <textarea
                            id="descricao"
                            name="descricao"
                            placeholder="Descreva detalhadamente o atendimento odontológico realizado"
                            value={formData.descricao}
                            onChange={handleChange}
                            required
                            rows="4"
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="dentista">🦷 Dentista Responsável:</label>
                          <input
                            type="text"
                            id="dentista"
                            name="dentista"
                            placeholder="Nome do dentista"
                            value={formData.dentista}
                            onChange={handleChange}
                            className="form-control"
                          />
                        </div>
                      </>
                    )}

                    {userRole === 'psicologa' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="psicologa">🧠 Psicóloga Responsável:</label>
                          <input
                            type="text"
                            id="psicologa"
                            name="psicologa"
                            placeholder="Nome da psicóloga"
                            value={formData.psicologa}
                            onChange={handleChange}
                            className="form-control"
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor="descricao">📝 Descrição do Atendimento:</label>
                          <textarea
                            id="descricao"
                            name="descricao"
                            placeholder="Descreva o atendimento psicológico realizado"
                            value={formData.descricao}
                            onChange={handleChange}
                            rows="4"
                            className="form-control"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Tab Odontograma */}
                {activeTab === 'odontograma' && (
                  <div className="tab-content">
                    <OdontogramaDentes
                      value={formData.odontograma?.procedimentos || []}
                      onChange={(procedimentos) => {
                        console.log('📥 Recebendo procedimentos do Odontograma:', procedimentos);
                        setFormData({
                          ...formData,
                          odontograma: {
                            ...formData.odontograma,
                            procedimentos: procedimentos
                          }
                        });
                      }}
                      onSave={(dadosOdontograma) => {
                        console.log('Ficha do odontograma salva:', dadosOdontograma);
                      }}
                      onClose={() => setActiveTab('atendimento')}
                    />
                  </div>
                )}

                {/* Tab Fichas Psicológicas */}
                {activeTab === 'fichasPsicologicas' && (
                  <div className="tab-content">
                    <div className="fichas-psicologicas">
                      <div className="fichas-buttons">
                        {pacienteIdade !== null && pacienteIdade <= 12 && (
                          <button 
                            type="button" 
                            onClick={() => setShowFichaForm('AnamneseInfantil')}
                            className="ficha-button"
                          >
                            👶 Anamnese Infantil
                          </button>
                        )}
                        {pacienteIdade !== null && pacienteIdade > 12 && (
                          <button 
                            type="button" 
                            onClick={() => setShowFichaForm('AnamneseAdulto')}
                            className="ficha-button"
                          >
                            👤 Anamnese Adulto
                          </button>
                        )}
                        <button 
                          type="button" 
                          onClick={() => setShowFichaForm('FichaSintese')}
                          className="ficha-button"
                        >
                          📊 Ficha Síntese
                        </button>
                        <button 
                          type="button" 
                          onClick={() => setShowFichaForm('Evolucao')}
                          className="ficha-button"
                        >
                          📈 Ficha de Evolução
                        </button>
                      </div>

                      {showFichaForm === 'AnamneseInfantil' && (
                        <div className="ficha-form-container">
                          <AnamneseInfantilForm
                            pacienteId={paciente._id}
                            onSuccess={handleFichaPsicologicaSubmit}
                          />
                        </div>
                      )}
                      
                      {showFichaForm === 'AnamneseAdulto' && (
                        <div className="ficha-form-container">
                          <AnamneseAdultoForm
                            pacienteId={paciente._id}
                            onSuccess={handleFichaPsicologicaSubmit}
                          />
                        </div>
                      )}
                      
                      {showFichaForm === 'FichaSintese' && (
                        <div className="ficha-form-container">
                          <FichaSinteseForm
                            pacienteId={paciente._id}
                            onSuccess={handleFichaPsicologicaSubmit}
                          />
                        </div>
                      )}
                      
                      {showFichaForm === 'Evolucao' && (
                        <div className="ficha-form-container">
                          <EvolucaoForm
                            pacienteId={paciente._id}
                            onSuccess={handleFichaPsicologicaSubmit}
                          />
                        </div>
                      )}

                      {renderFichasPsicologicas()}
                    </div>
                  </div>
                )}

                {/* Tab Financeiro */}
                {activeTab === 'financeiro' && (
                  <div className="tab-content">
                    <ItensFinanceiro
                      pacienteId={paciente?._id}
                      especialidade={userRole === 'dentista' ? 'odontologia' : 'psicologia'}
                      itensSelecionados={itensFinanceiro}
                      onItensChange={setItensFinanceiro}
                      formaPagamento={formaPagamento}
                      onFormaPagamentoChange={setFormaPagamento}
                      parcelas={parcelas}
                      onParcelasChange={setParcelas}
                    />
                  </div>
                )}
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  onClick={handleSubmit} 
                  className="btn-primary"
                >
                  💾 Salvar Atendimento
                </button>
                <button 
                  type="button" 
                  onClick={() => navigate('/listar-agendamentos')} 
                  className="btn-secondary"
                >
                  ↩️ Voltar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AtendimentoForm;