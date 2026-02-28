import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { registerLocale } from 'react-datepicker';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../services/api';
import './PacienteForm.css';

registerLocale('pt-BR', ptBR);

const PacienteForm = () => {
  // ========== STATES PARA BUSCA ==========
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('nome'); // 'nome' ou 'cpf'
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [showSearch, setShowSearch] = useState(true); // Mostrar busca inicialmente
  const [selectedPatient, setSelectedPatient] = useState(null); // Paciente selecionado para edição

  // ========== STATES PARA CADASTRO ==========
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    dataNascimento: null,
    endereco: '',
    telefone: '',
    email: '',
  });
  const [foto, setFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [successDetails, setSuccessDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});

  // Formatação de CPF para exibição
  const formatCPF = (value) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  // Remove formatação do CPF
  const unformatCPF = (value) => {
    return value.replace(/\D/g, '');
  };

  // Formatação de telefone
  const formatPhone = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  };

  // ========== FUNÇÕES DE BUSCA ==========
  const handleSearch = async (e) => {
    e?.preventDefault();
    
    if (!searchTerm.trim()) {
      setSearchError('Digite um termo para busca');
      return;
    }

    setSearchLoading(true);
    setSearchError('');
    setSearchResults([]);
    setSelectedPatient(null);
    setSuccess('');

    try {
      let searchValue = searchTerm;
      
      if (searchType === 'cpf') {
        searchValue = unformatCPF(searchTerm);
      }

      const response = await api.get('/pacientes', {
        params: {
          search: searchValue,
          limit: 10
        }
      });

      const results = response.data.pacientes || [];
      setSearchResults(results);
      
      if (results.length === 0) {
        // Se não encontrou, prepara para cadastro com dados da busca
        prepareNewPatientFromSearch();
      }
    } catch (err) {
      console.error('Erro na busca:', err);
      setSearchError('Erro ao buscar pacientes. Tente novamente.');
    } finally {
      setSearchLoading(false);
    }
  };

  const prepareNewPatientFromSearch = () => {
    // Preenche o formulário com os dados da busca
    if (searchType === 'nome') {
      setFormData(prev => ({ ...prev, nome: searchTerm }));
    } else if (searchType === 'cpf') {
      setFormData(prev => ({ ...prev, cpf: formatCPF(searchTerm) }));
    }
    setShowSearch(false); // Esconde a busca e mostra o formulário
  };

  const handleSelectPatient = (paciente) => {
    setSelectedPatient(paciente);
    // Preenche o formulário com os dados do paciente selecionado
    setFormData({
      nome: paciente.nome || '',
      cpf: formatCPF(paciente.cpf) || '',
      dataNascimento: paciente.dataNascimento ? new Date(paciente.dataNascimento) : null,
      endereco: paciente.endereco || '',
      telefone: paciente.telefone ? formatPhone(paciente.telefone) : '',
      email: paciente.email || '',
    });
    if (paciente.foto) {
      setFotoPreview(`http://localhost:5000${paciente.foto}`);
    }
    setShowSearch(false); // Esconde a busca e mostra o formulário para edição
  };

  const handleEditPatient = () => {
    setSelectedPatient(null);
    setShowSearch(true);
    setSearchResults([]);
  };

  // ========== FUNÇÕES DO FORMULÁRIO ==========
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    let displayValue = value;
    if (name === 'cpf') {
      displayValue = formatCPF(value);
    } else if (name === 'telefone') {
      displayValue = formatPhone(value);
    }
    
    setFormData({ ...formData, [name]: displayValue });
    
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
    if (fieldErrors[name]) {
      setFieldErrors({ ...fieldErrors, [name]: null });
    }
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/jpg'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!validTypes.includes(file.type)) {
        setError('❌ Tipo de arquivo inválido. Use JPG, PNG ou GIF.');
        return;
      }

      if (file.size > maxSize) {
        setError('❌ Arquivo muito grande. Máximo 5MB.');
        return;
      }

      setFoto(file);
      setError('');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    
    const cpfNumbers = unformatCPF(formData.cpf);
    if (!cpfNumbers) {
      newErrors.cpf = 'CPF é obrigatório';
    } else if (cpfNumbers.length !== 11) {
      newErrors.cpf = 'CPF deve ter 11 dígitos';
    }
    
    if (!formData.dataNascimento) {
      newErrors.dataNascimento = 'Data de nascimento é obrigatória';
    }
    
    if (formData.telefone) {
      const phoneNumbers = formData.telefone.replace(/\D/g, '');
      if (phoneNumbers.length > 0 && (phoneNumbers.length < 10 || phoneNumbers.length > 11)) {
        newErrors.telefone = 'Telefone deve ter 10 ou 11 dígitos';
      }
    }
    
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setError('❌ Por favor, corrija os erros no formulário.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setSuccessDetails(null);

    try {
      const cpfLimpo = unformatCPF(formData.cpf);
      const telefoneLimpo = formData.telefone ? formData.telefone.replace(/\D/g, '') : undefined;
      
      const dataToSend = {
        nome: formData.nome.trim(),
        cpf: cpfLimpo,
        dataNascimento: formData.dataNascimento.toISOString(),
        endereco: formData.endereco.trim() || undefined,
        telefone: telefoneLimpo,
        email: formData.email.trim() || undefined,
      };

      let response;
      let pacienteId;

      if (selectedPatient) {
        // EDITAR paciente existente
        response = await api.put(`/pacientes/${selectedPatient._id}`, dataToSend);
        pacienteId = selectedPatient._id;
      } else {
        // CRIAR novo paciente
        response = await api.post('/pacientes', dataToSend);
        pacienteId = response.data.paciente?._id || response.data._id;
      }

      // Enviar a foto, se selecionada
      if (foto && pacienteId) {
        const formDataFoto = new FormData();
        formDataFoto.append('foto', foto);
        await api.post(`/pacientes/${pacienteId}/foto`, formDataFoto, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      setSuccess(selectedPatient 
        ? '✅ Paciente atualizado com sucesso!' 
        : '✅ Paciente cadastrado com sucesso!');
      
      setSuccessDetails({
        nome: formData.nome,
        cpf: formatCPF(cpfLimpo),
        acao: selectedPatient ? 'editado' : 'cadastrado'
      });
      
      // Limpar formulário e voltar para busca
      setTimeout(() => {
        resetToSearch();
      }, 3000);
      
    } catch (err) {
      console.error('❌ Erro:', err);
      
      if (err.response?.data?.message?.includes('E11000 duplicate key')) {
        setFieldErrors({ cpf: 'Este CPF já está cadastrado no sistema' });
        setError('❌ CPF já cadastrado. Verifique e tente novamente.');
      } else {
        setError(err.response?.data?.message || 'Erro ao processar. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const resetToSearch = () => {
    setShowSearch(true);
    setSelectedPatient(null);
    setSearchTerm('');
    setSearchResults([]);
    setFormData({
      nome: '',
      cpf: '',
      dataNascimento: null,
      endereco: '',
      telefone: '',
      email: '',
    });
    setFoto(null);
    setFotoPreview(null);
    setErrors({});
    setFieldErrors({});
    setSuccess('');
    setSuccessDetails(null);
  };

  const handleNewPatient = () => {
    setSelectedPatient(null);
    setFormData({
      nome: searchType === 'nome' ? searchTerm : '',
      cpf: searchType === 'cpf' ? formatCPF(searchTerm) : '',
      dataNascimento: null,
      endereco: '',
      telefone: '',
      email: '',
    });
    setShowSearch(false);
  };

  return (
    <div className="PacienteForm">
      <div className="form-card">
        <div className="form-header">
          <h2>{showSearch ? '🔍 Buscar Paciente' : selectedPatient ? '✏️ Editar Paciente' : '📋 Cadastrar Paciente'}</h2>
          <p>
            {showSearch 
              ? 'Localize um paciente antes de cadastrar' 
              : selectedPatient 
                ? 'Editando dados do paciente' 
                : 'Preencha os dados do novo paciente'}
          </p>
        </div>

        {/* MENSAGENS DE SUCESSO/ERRO */}
        {error && <div className="error-message"><span>❌</span> {error}</div>}
        
        {success && (
          <div className="success-message">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <span style={{ fontSize: '24px' }}>✨</span>
              <span style={{ fontWeight: '600' }}>{success}</span>
            </div>
            {successDetails && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.7)',
                borderRadius: 'var(--border-radius)',
                padding: '10px',
                marginTop: '10px',
                border: '1px solid var(--success-color)'
              }}>
                <strong>{successDetails.nome}</strong> foi {successDetails.acao} com sucesso!
              </div>
            )}
          </div>
        )}

        {/* SEÇÃO DE BUSCA */}
        {showSearch && (
          <>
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

            {/* RESULTADOS DA BUSCA */}
            {searchResults.length > 0 && (
              <div className="search-results">
                <h3>Resultados encontrados ({searchResults.length})</h3>
                <div className="pacientes-list">
                  {searchResults.map((paciente) => (
                    <div 
                      key={paciente._id} 
                      className="paciente-card"
                      onClick={() => handleSelectPatient(paciente)}
                    >
                      <div className="paciente-avatar">
                        {paciente.foto ? (
                          <img src={`http://localhost:5000${paciente.foto}`} alt={paciente.nome} />
                        ) : (
                          <span>👤</span>
                        )}
                      </div>
                      <div className="paciente-info">
                        <div className="paciente-nome">{paciente.nome}</div>
                        <div className="paciente-detalhes">
                          <span>CPF: {formatCPF(paciente.cpf)}</span>
                          {paciente.telefone && (
                            <span>📞 {formatPhone(paciente.telefone)}</span>
                          )}
                        </div>
                      </div>
                      <div className="paciente-actions">
                        <button className="btn-select" type="button">Selecionar</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NENHUM RESULTADO ENCONTRADO */}
            {searchResults.length === 0 && searchTerm && !searchLoading && (
              <div className="new-patient-card">
                <h3>➕ Nenhum paciente encontrado</h3>
                <p>Deseja cadastrar um novo paciente com os dados informados?</p>
                <div className="new-patient-actions">
                  <button 
                    className="btn-primary" 
                    onClick={handleNewPatient}
                    type="button"
                  >
                    <span>➕</span> Cadastrar Novo Paciente
                  </button>
                  <button 
                    className="btn-secondary" 
                    onClick={() => setSearchTerm('')}
                    type="button"
                  >
                    <span>🔄</span> Nova Busca
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* FORMULÁRIO DE CADASTRO/EDIÇÃO */}
        {!showSearch && (
          <>
            {/* Botão voltar para busca */}
            <button 
              className="btn-secondary back-button"
              onClick={resetToSearch}
              type="button"
            >
              <span>←</span> Voltar para busca
            </button>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label><span>👤</span> Nome completo *</label>
                  <input
                    type="text"
                    name="nome"
                    placeholder="Digite o nome completo"
                    value={formData.nome}
                    onChange={handleChange}
                    className={errors.nome ? 'error' : ''}
                    disabled={loading}
                  />
                  {errors.nome && <div className="error-text"><span>⚠️</span> {errors.nome}</div>}
                </div>

                <div className="form-group">
                  <label><span>🆔</span> CPF *</label>
                  <input
                    type="text"
                    name="cpf"
                    placeholder="000.000.000-00"
                    value={formData.cpf}
                    onChange={handleChange}
                    maxLength="14"
                    className={errors.cpf || fieldErrors.cpf ? 'error' : ''}
                    disabled={loading}
                  />
                  {(errors.cpf || fieldErrors.cpf) && (
                    <div className="error-text"><span>⚠️</span> {fieldErrors.cpf || errors.cpf}</div>
                  )}
                </div>

                <div className="form-group">
                  <label><span>📅</span> Data de Nascimento *</label>
                  <DatePicker
                    selected={formData.dataNascimento}
                    onChange={(date) => {
                      setFormData({ ...formData, dataNascimento: date });
                      if (errors.dataNascimento) setErrors({ ...errors, dataNascimento: null });
                    }}
                    locale="pt-BR"
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/AAAA"
                    maxDate={new Date()}
                    showYearDropdown
                    scrollableYearDropdown
                    yearDropdownItemNumber={100}
                    disabled={loading}
                  />
                  {errors.dataNascimento && (
                    <div className="error-text"><span>⚠️</span> {errors.dataNascimento}</div>
                  )}
                </div>

                <div className="form-group">
                  <label><span>📞</span> Telefone</label>
                  <input
                    type="text"
                    name="telefone"
                    placeholder="(00) 00000-0000"
                    value={formData.telefone}
                    onChange={handleChange}
                    maxLength="15"
                    className={errors.telefone || fieldErrors.telefone ? 'error' : ''}
                    disabled={loading}
                  />
                  {(errors.telefone || fieldErrors.telefone) && (
                    <div className="error-text"><span>⚠️</span> {fieldErrors.telefone || errors.telefone}</div>
                  )}
                </div>

                <div className="form-group full-width">
                  <label><span>📍</span> Endereço</label>
                  <input
                    type="text"
                    name="endereco"
                    placeholder="Rua, número, bairro, cidade - CEP"
                    value={formData.endereco}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className="form-group full-width">
                  <label><span>✉️</span> Email</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="paciente@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    className={errors.email || fieldErrors.email ? 'error' : ''}
                    disabled={loading}
                  />
                  {(errors.email || fieldErrors.email) && (
                    <div className="error-text"><span>⚠️</span> {fieldErrors.email || errors.email}</div>
                  )}
                </div>

                <div className="form-group full-width">
                  <label><span>📸</span> Foto do Paciente</label>
                  <div className={`foto-upload ${foto || fotoPreview ? 'has-file' : ''}`}>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/jpg"
                      onChange={handleFotoChange}
                      disabled={loading}
                    />
                    {fotoPreview ? (
                      <div className="foto-preview">
                        <img src={fotoPreview} alt="Preview" />
                        <span>Clique para trocar a foto</span>
                      </div>
                    ) : (
                      <div className="foto-preview">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                        <span>Clique para selecionar uma foto</span>
                        <small>JPG, PNG ou GIF (max. 5MB)</small>
                      </div>
                    )}
                  </div>
                  {foto && <div className="foto-nome"><span>✅</span> {foto.name}</div>}
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? (
                    <><span className="spinner-small"></span> {selectedPatient ? 'Atualizando...' : 'Cadastrando...'}</>
                  ) : (
                    <><span>💾</span> {selectedPatient ? 'Atualizar Paciente' : 'Cadastrar Paciente'}</>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default PacienteForm;