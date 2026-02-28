import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { registerLocale } from 'react-datepicker';
import { format, isValid } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../services/api';
import './AgendamentoList.css';

registerLocale('pt-BR', ptBR);

const AgendamentoList = () => {
  const navigate = useNavigate();
  
  // ========== ESTADOS ==========
  const [agendamentos, setAgendamentos] = useState([]);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filtroStatus, setFiltroStatus] = useState('agendado');
  const [filtroProfissional, setFiltroProfissional] = useState('todos');
  const [profissionais, setProfissionais] = useState([]);
  const [showReagendarModal, setShowReagendarModal] = useState(false);
  const [agendamentoSelecionado, setAgendamentoSelecionado] = useState(null);
  const [novaData, setNovaData] = useState(new Date());
  const [motivoReagendamento, setMotivoReagendamento] = useState('');
  
  const role = localStorage.getItem('role')?.toLowerCase();
  const token = localStorage.getItem('token');
  const userEmail = token ? JSON.parse(atob(token.split('.')[1]))?.email : '';

  console.log('🎯 Papel do usuário:', role);
  console.log('📧 Email do usuário:', userEmail);

  // ========== EFEITOS ==========
  useEffect(() => {
    fetchAgendamentos();
    fetchProfissionais();
  }, []);

  // ========== FUNÇÕES DE BUSCA ==========
  const fetchAgendamentos = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filtroStatus !== 'todos') params.status = filtroStatus;
      if (filtroProfissional !== 'todos') params.profissional = filtroProfissional;
      
      const response = await api.get('/agendamentos', { params });
      console.log('📋 Agendamentos recebidos:', response.data);
      setAgendamentos(response.data);
      setError(null);
    } catch (err) {
      console.error('❌ Erro ao buscar agendamentos:', err);
      setError('Não foi possível carregar a lista de agendamentos.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfissionais = async () => {
    try {
      console.log('🔄 Buscando profissionais baseado no papel:', role);
      
      let dentistasData = [];
      let psicologasData = [];
      
      if (role === 'admin' || role === 'recepcionista') {
        try {
          const [dentistasRes, psicologasRes] = await Promise.allSettled([
            api.get('/usuarios/users?role=dentista'),
            api.get('/usuarios/users?role=psicologa')
          ]);
          
          if (dentistasRes.status === 'fulfilled') {
            dentistasData = Array.isArray(dentistasRes.value.data) ? dentistasRes.value.data : [];
          }
          if (psicologasRes.status === 'fulfilled') {
            psicologasData = Array.isArray(psicologasRes.value.data) ? psicologasRes.value.data : [];
          }
        } catch (err) {
          console.log('Erro ao buscar profissionais, mas continuando...');
        }
      } else if (role === 'psicologa') {
        try {
          const psicologasRes = await api.get('/usuarios/users?role=psicologa');
          psicologasData = Array.isArray(psicologasRes.data) ? psicologasRes.data : [];
        } catch (err) {
          console.log('Erro ao carregar psicólogas:', err);
        }
      } else if (role === 'dentista') {
        try {
          const dentistasRes = await api.get('/usuarios/users?role=dentista');
          dentistasData = Array.isArray(dentistasRes.data) ? dentistasRes.data : [];
        } catch (err) {
          console.log('Erro ao carregar dentistas:', err);
        }
      }
      
      const todosProfissionais = [
        ...dentistasData.map(d => ({ ...d, tipo: 'dentista' })),
        ...psicologasData.map(p => ({ ...p, tipo: 'psicologa' }))
      ];
      
      console.log('✅ Profissionais carregados:', todosProfissionais);
      setProfissionais(todosProfissionais);
    } catch (err) {
      console.error('❌ Erro ao buscar profissionais:', err);
      setProfissionais([]);
    }
  };

  // ========== FUNÇÕES UTILITÁRIAS ==========
  const filterAgendamentosByDate = (agendamentos, selectedDate) => {
    if (!selectedDate) return agendamentos;
    
    return agendamentos.filter((agendamento) => {
      const agendamentoDate = new Date(agendamento.data);
      return (
        isValid(agendamentoDate) &&
        agendamentoDate.getDate() === selectedDate.getDate() &&
        agendamentoDate.getMonth() === selectedDate.getMonth() &&
        agendamentoDate.getFullYear() === selectedDate.getFullYear()
      );
    });
  };

  const formatarTelefone = (telefone) => {
    if (!telefone) return '';
    const numbers = telefone.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'agendado': return 'status-agendado';
      case 'concluído': return 'status-concluido';
      case 'cancelado': return 'status-cancelado';
      case 'reagendado': return 'status-reagendado';
      default: return '';
    }
  };

  // ========== FUNÇÕES DE PERMISSÃO ==========
  const podeAtender = (agendamento) => {
    if (!agendamento) return false;
    if (role === 'admin') return true;
    if (role === 'dentista' && agendamento.dentista === userEmail) return true;
    if (role === 'psicologa' && agendamento.psicologa === userEmail) return true;
    return false;
  };

  const podeConcluir = (agendamento) => {
    if (!agendamento) return false;
    if (role === 'admin') return true;
    if (role === 'dentista' && agendamento.dentista === userEmail) return true;
    if (role === 'psicologa' && agendamento.psicologa === userEmail) return true;
    return false;
  };

  const podeCancelar = (agendamento) => {
    if (!agendamento) return false;
    if (role === 'admin') return true;
    if (role === 'recepcionista') return true;
    if (role === 'dentista' && agendamento.dentista === userEmail) return true;
    if (role === 'psicologa' && agendamento.psicologa === userEmail) return true;
    return false;
  };

  const podeReagendar = (agendamento) => {
    if (!agendamento) return false;
    if (role === 'admin') return true;
    if (role === 'recepcionista') return true;
    if (role === 'dentista' && agendamento.dentista === userEmail) return true;
    if (role === 'psicologa' && agendamento.psicologa === userEmail) return true;
    return false;
  };

  // ========== HANDLERS ==========
  const handleAtenderPaciente = (pacienteId, agendamentoId) => {
    console.log('🏥 Atendendo paciente:', pacienteId, 'Agendamento:', agendamentoId);
    navigate(`/atender-paciente/${pacienteId}`, { state: { agendamentoId } });
  };

  const handleConcluirAgendamento = async (id) => {
    if (!window.confirm('Marcar este atendimento como concluído?')) return;
    
    try {
      await api.post(`/agendamentos/${id}/concluir`);
      fetchAgendamentos();
    } catch (err) {
      console.error('Erro ao concluir agendamento:', err);
      setError('Erro ao concluir agendamento.');
    }
  };

  const handleCancelarAgendamento = async (id) => {
    if (!window.confirm('Tem certeza que deseja cancelar este agendamento?')) return;
    
    try {
      await api.delete(`/agendamentos/${id}`);
      fetchAgendamentos();
    } catch (err) {
      console.error('Erro ao cancelar agendamento:', err);
      setError('Erro ao cancelar agendamento.');
    }
  };

  const handleReagendar = (agendamento) => {
    setAgendamentoSelecionado(agendamento);
    setNovaData(new Date(agendamento.data));
    setMotivoReagendamento('');
    setShowReagendarModal(true);
  };

  const handleConfirmarReagendamento = async () => {
    try {
      await api.put(`/agendamentos/${agendamentoSelecionado._id}`, {
        data: novaData.toISOString(),
        motivoReagendamento
      });
      setShowReagendarModal(false);
      fetchAgendamentos();
    } catch (err) {
      console.error('Erro ao reagendar:', err);
      setError('Erro ao reagendar consulta.');
    }
  };

  const displayedAgendamentos = filterAgendamentosByDate(agendamentos, selectedDate);

  if (isLoading) return <div className="loading-spinner"><div className="spinner"></div></div>;

  // ========== RENDERIZAÇÃO ==========
  return (
    <div className="AgendamentoList">
      <div className="layout-container">
        {/* Sidebar do Calendário */}
        <div className="calendar-sidebar">
          <h3>📅 Calendário</h3>
          <DatePicker
            selected={selectedDate}
            onChange={(date) => setSelectedDate(date)}
            locale="pt-BR"
            inline
            calendarClassName="sidebar-calendar"
          />
          <button 
            className="btn-secondary limpar-data"
            onClick={() => setSelectedDate(null)}
          >
            Limpar filtro
          </button>
        </div>

        {/* Conteúdo Principal */}
        <div className="agendamentos-content">
          <div className="content-header">
            <h2>
              {selectedDate 
                ? `Agendamentos - ${format(selectedDate, 'dd/MM/yyyy', { locale: ptBR })}`
                : 'Todos os Agendamentos'}
            </h2>
          </div>

          {/* Filtros */}
          <div className="filtros-container">
            <div className="filtro-group">
              <label>Status:</label>
              <select 
                value={filtroStatus} 
                onChange={(e) => {
                  setFiltroStatus(e.target.value);
                  fetchAgendamentos();
                }}
              >
                <option value="todos">Todos</option>
                <option value="agendado">📅 Agendado</option>
                <option value="reagendado">🔄 Reagendado</option>
                <option value="concluído">✅ Concluído</option>
                <option value="cancelado">❌ Cancelado</option>
              </select>
            </div>

            <div className="filtro-group">
              <label>Profissional:</label>
              <select 
                value={filtroProfissional} 
                onChange={(e) => {
                  setFiltroProfissional(e.target.value);
                  fetchAgendamentos();
                }}
              >
                <option value="todos">Todos</option>
                {profissionais.map(prof => (
                  <option key={prof.email} value={prof.email}>
                    {prof.nome || prof.email} ({prof.tipo === 'dentista' ? '🦷' : '🧠'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          {/* Lista de Agendamentos */}
          {displayedAgendamentos.length === 0 ? (
            <div className="empty-state">
              <p>Nenhum agendamento encontrado.</p>
            </div>
          ) : (
            <div className="agendamentos-lista">
              {displayedAgendamentos.map((agendamento) => {
                const agendamentoDate = new Date(agendamento.data);
                return (
                  <div key={agendamento._id} className="agendamento-card">
                    {/* HEADER DO CARD */}
                    <div className="agendamento-header">
                      <span className={`status-badge ${getStatusBadgeClass(agendamento.status)}`}>
                        {agendamento.status === 'agendado' && '📅'}
                        {agendamento.status === 'reagendado' && '🔄'}
                        {agendamento.status === 'concluído' && '✅'}
                        {agendamento.status === 'cancelado' && '❌'}
                        {agendamento.status}
                      </span>
                      <span className="agendamento-horario">
                        {isValid(agendamentoDate) && format(agendamentoDate, 'HH:mm', { locale: ptBR })}
                      </span>
                    </div>

                    {/* CORPO DO CARD */}
                    <div className="agendamento-body">
                      <div className="paciente-info">
                        <div className="paciente-avatar">
                          {agendamento.paciente?.foto ? (
                            <img 
                              src={`http://localhost:5000/uploads/pacientes/${agendamento.paciente.foto}`} 
                              alt=""
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = '👤';
                              }}
                            />
                          ) : (
                            <span>👤</span>
                          )}
                        </div>
                        <div className="paciente-detalhes">
                          <div className="paciente-nome">
                            {agendamento.paciente?.nome || 'Paciente'}
                          </div>
                          <div className="paciente-cpf">
                            CPF: {agendamento.paciente?.cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                          </div>
                        </div>
                      </div>

                      <div className="agendamento-info">
                        <p><strong>Procedimento:</strong> {agendamento.procedimento}</p>
                        {agendamento.psicologa && (
                          <p><strong>🧠 Psicóloga:</strong> {agendamento.psicologa}</p>
                        )}
                        {agendamento.dentista && (
                          <p><strong>🦷 Dentista:</strong> {agendamento.dentista}</p>
                        )}
                      </div>
                    </div>

                    {/* AÇÕES */}
                    <div className="agendamento-actions">
                      {agendamento.status === 'agendado' && podeAtender(agendamento) && (
                        <button
                          className="btn-atender"
                          onClick={() => handleAtenderPaciente(agendamento.paciente?._id, agendamento._id)}
                        >
                          🏥 Atender
                        </button>
                      )}
                      {agendamento.status === 'agendado' && podeConcluir(agendamento) && (
                        <button
                          className="btn-concluir"
                          onClick={() => handleConcluirAgendamento(agendamento._id)}
                        >
                          ✅ Concluir
                        </button>
                      )}
                      {agendamento.status === 'agendado' && podeReagendar(agendamento) && (
                        <button
                          className="btn-reagendar"
                          onClick={() => handleReagendar(agendamento)}
                        >
                          🔄 Reagendar
                        </button>
                      )}
                      {agendamento.status === 'agendado' && podeCancelar(agendamento) && (
                        <button
                          className="btn-cancelar"
                          onClick={() => handleCancelarAgendamento(agendamento._id)}
                        >
                          ❌ Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal de Reagendamento */}
      {showReagendarModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>🔄 Reagendar Consulta</h3>
            
            <div className="paciente-info-modal">
              <strong>Paciente:</strong> {agendamentoSelecionado?.paciente?.nome}
            </div>

            <div className="form-group">
              <label>Nova Data e Hora:</label>
              <DatePicker
                selected={novaData}
                onChange={(date) => setNovaData(date)}
                locale="pt-BR"
                dateFormat="dd/MM/yyyy HH:mm"
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={30}
                minDate={new Date()}
                minTime={new Date(new Date().setHours(8, 0, 0))}
                maxTime={new Date(new Date().setHours(19, 0, 0))}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label>Motivo do Reagendamento:</label>
              <textarea
                value={motivoReagendamento}
                onChange={(e) => setMotivoReagendamento(e.target.value)}
                placeholder="Descreva o motivo do reagendamento"
                rows="3"
              />
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={handleConfirmarReagendamento}>
                Confirmar Reagendamento
              </button>
              <button className="btn-secondary" onClick={() => setShowReagendarModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgendamentoList;