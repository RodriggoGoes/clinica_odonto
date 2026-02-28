import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { registerLocale } from 'react-datepicker';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../services/api';
import './AgendamentoForm.css';

registerLocale('pt-BR', ptBR);

const AgendamentoForm = () => {
  const navigate = useNavigate();
  
  // Estados para busca de paciente
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('nome');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  
  // Estado do paciente selecionado
  const [paciente, setPaciente] = useState(null);
  const [isPacienteConfirmed, setIsPacienteConfirmed] = useState(false);
  
  // Estados do formulário
  const [formData, setFormData] = useState({
    data: new Date(),
    dentista: '',
    psicologa: '',
    procedimento: '',
    status: 'agendado',
    tipoProfissional: 'dentista',
    observacoes: ''
  });
  
  const [dentistas, setDentistas] = useState([]);
  const [psicologas, setPsicologas] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userEmail, setUserEmail] = useState('');

  // Funções para horário comercial
  const getMinTime = (date) => {
    const minTime = new Date(date);
    minTime.setHours(8, 0, 0, 0);
    return minTime;
  };

  const getMaxTime = (date) => {
    const maxTime = new Date(date);
    maxTime.setHours(19, 0, 0, 0);
    return maxTime;
  };

  // Formatação de CPF para exibição
  const formatCPF = (value) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  // Formatação de telefone
  const formatPhone = (phone) => {
    if (!phone) return '';
    const numbers = phone.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  };

  useEffect(() => {
    // Verificar autenticação
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Decodificar token para pegar role
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      setUserRole(decoded.role?.toLowerCase());
      setUserEmail(decoded.email);
      console.log('Token decodificado:', decoded);
    } catch (err) {
      console.error('Erro ao decodificar token:', err);
    }

    // Carregar profissionais - AGORA COM LÓGICA CORRETA
    const fetchProfissionais = async () => {
      try {
        console.log('🔄 Buscando profissionais. Role do usuário:', userRole);
        
        let dentistasData = [];
        let psicologasData = [];
        
        // Admin e recepcionista podem ver todos
        if (userRole === 'admin' || userRole === 'recepcionista') {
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
        } 
        // Psicóloga vê só psicólogas (ela não precisa ver dentistas)
        else if (userRole === 'psicologa') {
          try {
            const psicologasRes = await api.get('/usuarios/users?role=psicologa');
            psicologasData = Array.isArray(psicologasRes.data) ? psicologasRes.data : [];
            console.log('✅ Psicólogas carregadas:', psicologasData);
          } catch (err) {
            console.log('Erro ao carregar psicólogas:', err);
          }
        }
        // Dentista vê só dentistas
        else if (userRole === 'dentista') {
          try {
            const dentistasRes = await api.get('/usuarios/users?role=dentista');
            dentistasData = Array.isArray(dentistasRes.data) ? dentistasRes.data : [];
            console.log('✅ Dentistas carregados:', dentistasData);
          } catch (err) {
            console.log('Erro ao carregar dentistas:', err);
          }
        }
        
        setDentistas(dentistasData);
        setPsicologas(psicologasData);
        
        // Se for psicóloga, já selecionar o tipoProfissional como 'psicologa'
        if (userRole === 'psicologa') {
          setFormData(prev => ({ ...prev, tipoProfissional: 'psicologa' }));
        }
        // Se for dentista, já selecionar o tipoProfissional como 'dentista'
        if (userRole === 'dentista') {
          setFormData(prev => ({ ...prev, tipoProfissional: 'dentista' }));
        }
        
      } catch (err) {
        console.error('❌ Erro ao carregar profissionais:', err);
        setDentistas([]);
        setPsicologas([]);
      }
    };

    if (userRole) {
      fetchProfissionais();
    }
  }, [navigate, userRole]);

  // Função de busca de pacientes
  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchTerm.trim()) {
      setSearchError('Digite um termo para busca');
      return;
    }

    setSearchLoading(true);
    setSearchError('');
    setSearchResults([]);

    try {
      let searchValue = searchTerm;
      if (searchType === 'cpf') {
        searchValue = searchTerm.replace(/\D/g, '');
      }

      const response = await api.get('/pacientes', {
        params: { search: searchValue }
      });

      setSearchResults(response.data.pacientes || []);
      
      if (response.data.pacientes?.length === 0) {
        setSearchError('Nenhum paciente encontrado. Cadastre um novo paciente primeiro.');
      }
    } catch (err) {
      console.error('Erro na busca:', err);
      setSearchError('Erro ao buscar pacientes. Tente novamente.');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectPaciente = (selectedPaciente) => {
    setPaciente(selectedPaciente);
    setIsPacienteConfirmed(true);
    setSearchResults([]);
    setSearchTerm('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleDateChange = (date) => {
    setFormData({ ...formData, data: date });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!paciente || !isPacienteConfirmed) {
      setError('Selecione e confirme um paciente.');
      return;
    }

    if (!formData.dentista && !formData.psicologa) {
      setError('Selecione um profissional.');
      return;
    }

    if (!formData.data) {
      setError('Selecione uma data.');
      return;
    }

    if (formData.data < new Date()) {
      setError('A data do agendamento deve ser futura.');
      return;
    }

    if (!formData.procedimento.trim()) {
      setError('Descreva o procedimento.');
      return;
    }

    setLoading(true);

    try {
      const dataToSend = {
        paciente: paciente._id,
        data: formData.data.toISOString(),
        dentista: formData.tipoProfissional === 'dentista' ? formData.dentista : undefined,
        psicologa: formData.tipoProfissional === 'psicologa' ? formData.psicologa : undefined,
        procedimento: formData.procedimento.trim(),
        status: formData.status,
        observacoes: formData.observacoes.trim() || undefined
      };

      console.log('📤 Enviando agendamento:', dataToSend);
      const response = await api.post('/agendamentos', dataToSend);
      console.log('✅ Agendamento criado:', response.data);
      
      setSuccess('✅ Agendamento realizado com sucesso!');
      
      setFormData({
        data: new Date(),
        dentista: '',
        psicologa: '',
        procedimento: '',
        status: 'agendado',
        tipoProfissional: userRole === 'psicologa' ? 'psicologa' : userRole === 'dentista' ? 'dentista' : 'dentista',
        observacoes: ''
      });
      setPaciente(null);
      setIsPacienteConfirmed(false);
      
      setTimeout(() => {
        navigate('/listar-agendamentos');
      }, 2000);
      
    } catch (err) {
      console.error('❌ Erro ao criar agendamento:', err);
      setError(err.response?.data?.message || 'Erro ao criar agendamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="AgendamentoForm">
      <div className="form-card">
        <div className="form-header">
          <h2>📅 Agendar Consulta</h2>
          <p>Preencha os dados para agendar um atendimento</p>
        </div>

        {error && <div className="error-message"><span>❌</span> {error}</div>}
        {success && <div className="success-message"><span>✨</span> {success}</div>}

        {!isPacienteConfirmed ? (
          // SEÇÃO DE BUSCA DE PACIENTE
          <div className="paciente-search-section">
            <h3>🔍 Buscar Paciente</h3>
            
            <div className="search-type">
              <label className={searchType === 'nome' ? 'active' : ''}>
                <input
                  type="radio"
                  name="searchType"
                  value="nome"
                  checked={searchType === 'nome'}
                  onChange={(e) => setSearchType(e.target.value)}
                />
                <span>Buscar por Nome</span>
              </label>
              <label className={searchType === 'cpf' ? 'active' : ''}>
                <input
                  type="radio"
                  name="searchType"
                  value="cpf"
                  checked={searchType === 'cpf'}
                  onChange={(e) => setSearchType(e.target.value)}
                />
                <span>Buscar por CPF</span>
              </label>
            </div>

            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder={searchType === 'nome' ? 'Digite o nome do paciente...' : '000.000.000-00'}
                  value={searchTerm}
                  onChange={(e) => {
                    let value = e.target.value;
                    if (searchType === 'cpf') {
                      value = formatCPF(value);
                    }
                    setSearchTerm(value);
                    setSearchError('');
                  }}
                  maxLength={searchType === 'cpf' ? 14 : undefined}
                  disabled={searchLoading}
                  className="search-input"
                />
                <button 
                  type="submit" 
                  className="btn-primary search-button"
                  disabled={searchLoading}
                >
                  {searchLoading ? (
                    <><span className="spinner-small"></span> Buscando...</>
                  ) : (
                    <><span>🔍</span> Buscar</>
                  )}
                </button>
              </div>
            </form>

            {searchError && <div className="error-message"><span>⚠️</span> {searchError}</div>}

            {searchResults.length > 0 && (
              <div className="search-results">
                <h4>Pacientes encontrados:</h4>
                <div className="pacientes-list">
                  {searchResults.map((p) => (
                    <div 
                      key={p._id} 
                      className="paciente-card"
                      onClick={() => handleSelectPaciente(p)}
                    >
                      <div className="paciente-avatar">
                        {p.foto ? (
                          <img src={`http://localhost:5000${p.foto}`} alt={p.nome} />
                        ) : (
                          <span>👤</span>
                        )}
                      </div>
                      <div className="paciente-info">
                        <div className="paciente-nome">{p.nome}</div>
                        <div className="paciente-detalhes">
                          <span>CPF: {formatCPF(p.cpf)}</span>
                          {p.telefone && (
                            <span>📞 {formatPhone(p.telefone)}</span>
                          )}
                        </div>
                      </div>
                      <button type="button" className="btn-select">Selecionar</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="new-patient-link">
              <p>Não encontrou o paciente?</p>
              <button 
                type="button"
                className="btn-secondary"
                onClick={() => navigate('/cadastrar-paciente')}
              >
                <span>➕</span> Cadastrar Novo Paciente
              </button>
            </div>
          </div>
        ) : (
          // FORMULÁRIO DE AGENDAMENTO
          <>
            <div className="paciente-confirmado">
              <h4>Paciente selecionado:</h4>
              <div className="paciente-info-card">
                <div className="paciente-avatar">
                  {paciente.foto ? (
                    <img src={`http://localhost:5000${paciente.foto}`} alt={paciente.nome} />
                  ) : (
                    <span>👤</span>
                  )}
                </div>
                <div className="paciente-dados">
                  <strong>{paciente.nome}</strong>
                  <span>CPF: {formatCPF(paciente.cpf)}</span>
                  {paciente.telefone && <span>📞 {formatPhone(paciente.telefone)}</span>}
                </div>
                <button 
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsPacienteConfirmed(false)}
                >
                  Trocar Paciente
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full-width">
                  <label>Tipo de Profissional:</label>
                  <div className="radio-group">
                    <label className={formData.tipoProfissional === 'dentista' ? 'active' : ''}>
                      <input
                        type="radio"
                        name="tipoProfissional"
                        value="dentista"
                        checked={formData.tipoProfissional === 'dentista'}
                        onChange={handleChange}
                        disabled={loading || userRole === 'psicologa'} // Desabilitar se for psicóloga
                      />
                      <span>Dentista</span>
                    </label>
                    <label className={formData.tipoProfissional === 'psicologa' ? 'active' : ''}>
                      <input
                        type="radio"
                        name="tipoProfissional"
                        value="psicologa"
                        checked={formData.tipoProfissional === 'psicologa'}
                        onChange={handleChange}
                        disabled={loading || userRole === 'dentista'} // Desabilitar se for dentista
                      />
                      <span>Psicóloga</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Data e Hora *</label>
                  <DatePicker
                    selected={formData.data}
                    onChange={handleDateChange}
                    locale="pt-BR"
                    dateFormat="dd/MM/yyyy HH:mm"
                    showTimeSelect
                    timeFormat="HH:mm"
                    timeIntervals={30}
                    minDate={new Date()}
                    minTime={getMinTime(formData.data)}
                    maxTime={getMaxTime(formData.data)}
                    placeholderText="Selecione data e hora"
                    className="form-control"
                    disabled={loading}
                  />
                </div>

                {formData.tipoProfissional === 'dentista' && (
                  <div className="form-group">
                    <label>Dentista *</label>
                    <select
                      name="dentista"
                      value={formData.dentista}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="">Selecione um dentista</option>
                      {dentistas.length > 0 ? (
                        dentistas.map((dentista) => (
                          <option key={dentista._id || dentista.email} value={dentista.email}>
                            {dentista.nome || dentista.email}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>Nenhum dentista disponível</option>
                      )}
                    </select>
                    {dentistas.length === 0 && userRole !== 'dentista' && (
                      <small style={{ color: '#f39c12', display: 'block', marginTop: '5px' }}>
                        ⚠️ Nenhum dentista cadastrado. Contate o administrador.
                      </small>
                    )}
                  </div>
                )}

                {formData.tipoProfissional === 'psicologa' && (
                  <div className="form-group">
                    <label>Psicóloga *</label>
                    <select
                      name="psicologa"
                      value={formData.psicologa}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="">Selecione uma psicóloga</option>
                      {psicologas.length > 0 ? (
                        psicologas.map((psicologa) => (
                          <option key={psicologa._id || psicologa.email} value={psicologa.email}>
                            {psicologa.nome || psicologa.email}
                          </option>
                        ))
                      ) : (
                        <option value="" disabled>Nenhuma psicóloga disponível</option>
                      )}
                    </select>
                    {psicologas.length === 0 && userRole !== 'psicologa' && (
                      <small style={{ color: '#f39c12', display: 'block', marginTop: '5px' }}>
                        ⚠️ Nenhuma psicóloga cadastrada. Contate o administrador.
                      </small>
                    )}
                  </div>
                )}

                <div className="form-group full-width">
                  <label>Procedimento *</label>
                  <input
                    type="text"
                    name="procedimento"
                    placeholder="Descreva o procedimento a ser realizado"
                    value={formData.procedimento}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    maxLength="200"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Observações</label>
                  <textarea
                    name="observacoes"
                    placeholder="Observações adicionais sobre o agendamento (opcional)"
                    value={formData.observacoes}
                    onChange={handleChange}
                    disabled={loading}
                    rows="3"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? (
                    <><span className="spinner-small"></span> Agendando...</>
                  ) : (
                    <><span>📅</span> Confirmar Agendamento</>
                  )}
                </button>
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={() => navigate('/listar-agendamentos')}
                  disabled={loading}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default AgendamentoForm;