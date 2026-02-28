import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, isValid } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import api from '../services/api';
import './ProntuarioPaciente.css';
import AnamneseInfantilForm from './AnamneseInfantilForm';
import AnamneseAdultoForm from './AnamneseAdultoForm';
import FichaSinteseForm from './FichaSinteseForm';
import EvolucaoForm from './EvolucaoForm';
import AtendimentoOdontologicoDetalhes from './AtendimentoOdontologicoDetalhes';


const ProntuarioPaciente = () => {
  const [paciente, setPaciente] = useState(null);
  const [selectedPaciente, setSelectedPaciente] = useState(null);
  const [fichasPsicologicas, setFichasPsicologicas] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('dadosPessoais');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fotoFile, setFotoFile] = useState(null);
  const [showForm, setShowForm] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [selectedAtendimento, setSelectedAtendimento] = useState(null);
  const [selectedFicha, setSelectedFicha] = useState(null);
  const [showFichaModal, setShowFichaModal] = useState(false);
  const [showAtendimentoModal, setShowAtendimentoModal] = useState(false);
  const [showAtendimentoOdontologicoModal, setShowAtendimentoOdontologicoModal] = useState(false);
  const [selectedAtendimentoOdontologico, setSelectedAtendimentoOdontologico] = useState(null);
  const [userEmail, setUserEmail] = useState('');
  const navigate = useNavigate();

  // ========== FUNÇÕES UTILITÁRIAS ==========
  const formatarTelefone = (telefone) => {
    if (!telefone) return 'Não informado';
    const numbers = telefone.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  };

  const formatarDataComHora = (data) => {
    if (!data) return 'Data não informada';
    const dataObj = new Date(data);
    if (!isValid(dataObj)) return 'Data inválida';
    return format(dataObj, 'dd/MM/yyyy HH:mm', { locale: ptBR });
  };

  const getFotoUrl = (foto) => {
    if (!foto) return '/images/placeholder-paciente.svg';
    if (foto.startsWith('/uploads')) {
      return `http://localhost:5000${foto}`;
    }
    return `http://localhost:5000/uploads/pacientes/${foto}`;
  };

  const removerDuplicatas = (array) => {
    if (!array || !Array.isArray(array)) return [];
    const uniqueMap = new Map();
    array.forEach(item => {
      if (item && item._id && !uniqueMap.has(item._id.toString())) {
        uniqueMap.set(item._id.toString(), item);
      }
    });
    return Array.from(uniqueMap.values());
  };

  // ========== FUNÇÕES DOS MODAIS ==========
  const handleAbrirFicha = (ficha) => {
    setSelectedFicha(ficha);
    setShowFichaModal(true);
  };

  const handleFecharModal = () => {
    setShowFichaModal(false);
    setSelectedFicha(null);
  };

  const handleAbrirAtendimento = (atendimento) => {
    setSelectedAtendimento(atendimento);
    setShowAtendimentoModal(true);
  };

  const handleFecharAtendimentoModal = () => {
    setShowAtendimentoModal(false);
    setTimeout(() => setSelectedAtendimento(null), 300);
  };

  const handleAbrirAtendimentoOdontologico = (atendimento) => {
    setSelectedAtendimentoOdontologico(atendimento);
    setShowAtendimentoOdontologicoModal(true);
  };

  const handleFecharAtendimentoOdontologicoModal = () => {
    setShowAtendimentoOdontologicoModal(false);
    setTimeout(() => setSelectedAtendimentoOdontologico(null), 300);
  };

  // ========== EFFECTS ==========
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split('.')[1]));
        setUserRole(decoded.role?.toLowerCase());
        setUserEmail(decoded.email);
        console.log('Token decodificado:', decoded);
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

  useEffect(() => {
    setPaciente(null);
    setSelectedPaciente(null);
    setSearchQuery('');
    setError(null);
    setFotoFile(null);
    setFichasPsicologicas([]);
    setShowForm(null);
    setSelectedAtendimento(null);
    setSelectedFicha(null);
    setShowFichaModal(false);
    setShowAtendimentoModal(false);
    setShowAtendimentoOdontologicoModal(false);
  }, []);

  useEffect(() => {
    const fetchPaciente = async () => {
      if (searchQuery.trim().length < 2) {
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/pacientes', {
          params: {
            search: searchQuery,
            limit: 10
          }
        });
        
        if (response.data.pacientes && response.data.pacientes.length > 0) {
          setPaciente(response.data.pacientes[0]);
        } else {
          setPaciente(null);
          setError('Nenhum paciente encontrado.');
        }
      } catch (err) {
        console.error('Erro ao buscar paciente:', err);
        setError(
          err.response?.status === 404
            ? 'Nenhum paciente encontrado para a consulta.'
            : `Erro ao buscar paciente: ${err.response?.data?.message || err.message}`
        );
        setPaciente(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPaciente();
  }, [searchQuery]);

  // ========== HANDLERS ==========
  const handlePacienteClick = async (pacienteId) => {
  setLoading(true);
  setError(null);
  try {
    console.log('Selecionando paciente com ID:', pacienteId);
    const response = await api.get(`/pacientes/${pacienteId}`);
    
    if (!response.data) {
      throw new Error('Paciente não encontrado.');
    }
    
    console.log('Paciente selecionado (COMPLETO):', JSON.stringify(response.data, null, 2));
    console.log('Histórico de atendimentos:', response.data.historico);
    
    // Verificar cada atendimento do histórico
    if (response.data.historico) {
      response.data.historico.forEach((atend, index) => {
        console.log(`Atendimento ${index}:`, {
          data: atend.data,
          dentista: atend.dentista,
          temOdontograma: !!atend.odontograma,
          procedimentos: atend.odontograma?.procedimentos || 'Nenhum',
          planoTratamento: atend.odontograma?.planoTratamento || 'Nenhum'
        });
      });
    }
    
    setSelectedPaciente(response.data);


      if (userRole === 'psicologa') {
        try {
          const fichasResponse = await api.get(`/fichasPsicologicas/paciente/${pacienteId}`);
          console.log('Fichas psicológicas (raw):', fichasResponse.data);
          
          const fichasUnicas = removerDuplicatas(fichasResponse.data || []);
          console.log('Fichas únicas:', fichasUnicas);
          
          setFichasPsicologicas(fichasUnicas);
        } catch (fichaErr) {
          console.error('Erro ao carregar fichas:', fichaErr);
          setFichasPsicologicas([]);
        }
      }
    } catch (err) {
      console.error('Erro ao carregar prontuário:', err);
      setError(`Erro ao carregar prontuário do paciente: ${err.response?.data?.message || err.message}`);
      setSelectedPaciente(null);
      setFichasPsicologicas([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFichaPsicologicaSubmit = async (fichaData) => {
    setLoading(true);
    try {
      console.log('Enviando ficha psicológica:', fichaData);
      
      let tipo = '';
      if (fichaData.anamneseInfantil) tipo = 'AnamneseInfantil';
      else if (fichaData.anamneseAdulto) tipo = 'AnamneseAdulto';
      else if (fichaData.fichaSintese) tipo = 'FichaSintese';
      else if (fichaData.evolucao) tipo = 'Evolucao';

      const dataToSend = {
        pacienteId: selectedPaciente._id,
        tipo: tipo,
        psicologa: userEmail || 'Psicóloga não informada',
        data: new Date().toISOString(),
        ...fichaData
      };

      const response = await api.post('/fichasPsicologicas', dataToSend);
      console.log('Ficha psicológica criada:', response.data);
      setShowForm(null);
      handlePacienteClick(selectedPaciente._id);
    } catch (err) {
      console.error('Erro ao criar ficha psicológica:', err);
      setError(`Erro ao salvar ficha psicológica: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAtenderPaciente = async () => {
    if (!selectedPaciente || !selectedPaciente._id) {
      setError('Selecione um paciente válido.');
      return;
    }
    navigate(`/atender-paciente/${selectedPaciente._id}`);
  };

  const handleFotoUpload = async (e) => {
    e.preventDefault();
    if (!fotoFile) {
      setError('Selecione uma foto para enviar.');
      return;
    }
    if (!selectedPaciente || !selectedPaciente._id) {
      setError('Nenhum paciente selecionado.');
      return;
    }

    const formData = new FormData();
    formData.append('foto', fotoFile);

    setLoading(true);
    try {
      const response = await api.post(`/pacientes/${selectedPaciente._id}/foto`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log('Foto enviada:', response.data);
      setSelectedPaciente({
        ...selectedPaciente,
        foto: response.data.foto,
      });
      setFotoFile(null);
      setError(null);
      alert('Foto enviada com sucesso!');
    } catch (err) {
      console.error('Erro ao enviar foto:', err);
      setError('Erro ao enviar foto. Verifique o formato ou tamanho da imagem (máx. 5MB, JPEG/PNG/GIF).');
    } finally {
      setLoading(false);
    }
  };

  // ========== MODAL DE ATENDIMENTO PSICOLÓGICO ==========
  const renderAtendimentoModal = () => {
    if (!selectedAtendimento) return null;
    
    const atendimento = selectedAtendimento;
    
    return (
      <div className="modal-overlay" onClick={handleFecharAtendimentoModal}>
        <div className="modal-content atendimento-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>
              {atendimento.dentista ? '🦷 Atendimento Odontológico' : 
               atendimento.psicologa ? '🧠 Atendimento Psicológico' : 
               '📋 Atendimento'}
            </h2>
            <button className="modal-close" onClick={handleFecharAtendimentoModal}>✕</button>
          </div>
          
          <div className="modal-body">
            <div className="atendimento-metadata">
              <p><strong>📅 Data/Hora:</strong> {formatarDataComHora(atendimento.data)}</p>
              {atendimento.dentista && <p><strong>🦷 Dentista:</strong> {atendimento.dentista}</p>}
              {atendimento.psicologa && <p><strong>🧠 Psicóloga:</strong> {atendimento.psicologa}</p>}
            </div>
            
            <div className="atendimento-secao">
              <h3>📝 Descrição Completa</h3>
              <p>{atendimento.descricao || 'Não informado'}</p>
            </div>

            {atendimento.odontograma && (
              <div className="atendimento-secao">
                <h3>🦷 Odontograma</h3>
                
                {atendimento.odontograma.procedimentos?.length > 0 && (
                  <>
                    <h4>Procedimentos Realizados</h4>
                    <div className="procedimentos-lista">
                      {atendimento.odontograma.procedimentos.map((proc, idx) => (
                        <div key={idx} className="procedimento-item-detalhe">
                          <span className="procedimento-nome">
                            {proc.procedimento === 'Outros' ? proc.descricao : proc.procedimento}
                          </span>
                          {proc.dentes?.length > 0 && (
                            <span className="procedimento-dentes">
                              Dentes: {proc.dentes.join(', ')}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {atendimento.odontograma.planoTratamento?.length > 0 && (
                  <>
                    <h4>Plano de Tratamento</h4>
                    <table className="tratamento-tabela">
                      <thead>
                        <tr>
                          <th>Tratamento</th>
                          <th>Dente</th>
                          <th>Valor</th>
                          <th>Qtd</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {atendimento.odontograma.planoTratamento.map((plano, idx) => (
                          <tr key={idx}>
                            <td>{plano.tratamentoSugerido}</td>
                            <td>{plano.dente}</td>
                            <td>R$ {plano.valor?.toFixed(2) || '0.00'}</td>
                            <td>{plano.quantidade || 1}</td>
                            <td>R$ {plano.valorTotal?.toFixed(2) || '0.00'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
              </div>
            )}

            {atendimento.fichasDetalhadas && atendimento.fichasDetalhadas.length > 0 && (
              <div className="atendimento-secao">
                <h3>🧠 Fichas Psicológicas deste Atendimento</h3>
                <div className="fichas-associadas">
                  {atendimento.fichasDetalhadas.map((ficha, idx) => (
                    <div key={ficha._id || idx} className="ficha-associada-card">
                      <div className="ficha-associada-header">
                        <span className="ficha-tipo">
                          {ficha.tipo === 'AnamneseInfantil' && '👶'}
                          {ficha.tipo === 'AnamneseAdulto' && '👤'}
                          {ficha.tipo === 'FichaSintese' && '📊'}
                          {ficha.tipo === 'Evolucao' && '📈'} {ficha.tipo}
                        </span>
                        <span className="ficha-data">
                          {ficha.dataCriacao ? format(new Date(ficha.dataCriacao), 'dd/MM/yyyy') : ''}
                        </span>
                      </div>
                      <div className="ficha-associada-body">
                        {ficha.tipo === 'AnamneseInfantil' && ficha.anamneseInfantil && (
                          <p><strong>Motivo:</strong> {ficha.anamneseInfantil.motivoConsulta}</p>
                        )}
                        {ficha.tipo === 'AnamneseAdulto' && ficha.anamneseAdulto && (
                          <p><strong>História:</strong> {ficha.anamneseAdulto.historiaDoencaAtual?.substring(0, 100)}...</p>
                        )}
                        {ficha.tipo === 'FichaSintese' && ficha.fichaSintese && (
                          <p><strong>Queixa:</strong> {ficha.fichaSintese.queixaCliente?.substring(0, 100)}...</p>
                        )}
                        {ficha.tipo === 'Evolucao' && ficha.evolucao && (
                          <p><strong>Evolução:</strong> {ficha.evolucao.evolucao?.substring(0, 100)}...</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="modal-footer">
            <button className="btn-secondary" onClick={handleFecharAtendimentoModal}>
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ========== MODAL DE FICHA PSICOLÓGICA ==========
  const renderFichaModal = () => {
    if (!selectedFicha) return null;
    
    const ficha = selectedFicha;
    
    return (
      <div className="modal-overlay" onClick={handleFecharModal}>
        <div className="modal-content ficha-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>
              {ficha.tipo === 'AnamneseInfantil' && '👶 Anamnese Infantil'}
              {ficha.tipo === 'AnamneseAdulto' && '👤 Anamnese Adulto'}
              {ficha.tipo === 'FichaSintese' && '📊 Ficha Síntese'}
              {ficha.tipo === 'Evolucao' && '📈 Ficha de Evolução'}
            </h2>
            <button className="modal-close" onClick={handleFecharModal}>✕</button>
          </div>
          
          <div className="modal-body">
            <div className="ficha-metadata">
              <p><strong>📅 Data:</strong> {formatarDataComHora(ficha.dataCriacao || ficha.data)}</p>
              <p><strong>🧠 Psicóloga:</strong> {ficha.psicologa || 'Não informado'}</p>
            </div>
            
            {/* ANAMNESE INFANTIL */}
            {ficha.tipo === 'AnamneseInfantil' && ficha.anamneseInfantil && (
              <div className="ficha-detalhes">
                <h3>📋 Dados de Identificação</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Nome:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.nome || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Sexo:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.sexo || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Idade:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.idade || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Data Nasc.:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.dataNascimento || 'Não informado'}
                  </div>
                </div>
                <h3>💬 Motivo da Consulta</h3>
                <p>{ficha.anamneseInfantil.motivoConsulta || 'Não informado'}</p>
              </div>
            )}
            
            {/* ANAMNESE ADULTO */}
            {ficha.tipo === 'AnamneseAdulto' && ficha.anamneseAdulto && (
              <div className="ficha-detalhes">
                <h3>📋 Dados de Identificação</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Nome:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.nome || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Sexo:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.sexo || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Idade:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.idade || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Estado Civil:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.estadoCivil || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Profissão:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.profissao || 'Não informado'}
                  </div>
                </div>
                <h3>💬 História da Doença Atual</h3>
                <p>{ficha.anamneseAdulto.historiaDoencaAtual || 'Não informado'}</p>
              </div>
            )}
            
            {/* FICHA SÍNTESE */}
            {ficha.tipo === 'FichaSintese' && ficha.fichaSintese && (
              <div className="ficha-detalhes">
                <h3>📅 Dados da Triagem</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Data Triagem:</strong> {ficha.fichaSintese.dataTriagem ? format(new Date(ficha.fichaSintese.dataTriagem), 'dd/MM/yyyy') : 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Realizada por:</strong> {ficha.fichaSintese.realizadaPor || 'Não informado'}
                  </div>
                </div>
                <h3>📊 Dados do Processo</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Total Sessões:</strong> {ficha.fichaSintese.dadosProcesso?.totalSessoes || '0'}
                  </div>
                  <div className="info-item">
                    <strong>Faltas:</strong> {ficha.fichaSintese.dadosProcesso?.faltasPaciente || '0'}
                  </div>
                </div>
                <h3>💬 Queixa do Cliente</h3>
                <p>{ficha.fichaSintese.queixaCliente || 'Não informado'}</p>
              </div>
            )}
            
            {/* EVOLUÇÃO */}
            {ficha.tipo === 'Evolucao' && ficha.evolucao && (
              <div className="ficha-detalhes">
                <h3>📅 Dados da Sessão</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Sessão nº:</strong> {ficha.evolucao.sessao || 'Não informado'}
                  </div>
                  <div className="info-item">
                    <strong>Data:</strong> {ficha.evolucao.dataAtendimento ? format(new Date(ficha.evolucao.dataAtendimento), 'dd/MM/yyyy') : 'Não informado'}
                  </div>
                </div>
                <h3>📈 Evolução</h3>
                <p>{ficha.evolucao.evolucao || 'Não informado'}</p>
              </div>
            )}
          </div>
          
          <div className="modal-footer">
            <button className="btn-secondary" onClick={handleFecharModal}>
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ========== RENDERIZAÇÃO DAS ABAS ==========
  const renderDadosPessoais = () => {
    if (!selectedPaciente) return <p>Selecione um paciente para ver os dados.</p>;
    const dataNascimento = new Date(selectedPaciente.dataNascimento);
    const fotoUrl = getFotoUrl(selectedPaciente.foto);

    return (
      <div className="dados-pessoais">
        <h3>📋 Dados Pessoais</h3>
        <div className="foto-container">
          <img
            src={fotoUrl}
            alt={`Foto de ${selectedPaciente.nome}`}
            className="paciente-foto"
            onError={(e) => {
              console.log('Erro ao carregar imagem, usando placeholder');
              e.target.src = '/images/placeholder-paciente.svg';
              e.target.onerror = null;
            }}
          />
          {userRole === 'recepcionista' && (
            <form onSubmit={handleFotoUpload} className="foto-upload-form">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif"
                onChange={(e) => setFotoFile(e.target.files[0])}
                className="foto-input"
                disabled={loading}
              />
              <button type="submit" className="upload-button" disabled={loading}>
                {loading ? 'Enviando...' : '📸 Enviar Foto'}
              </button>
            </form>
          )}
        </div>
        <div className="info-grid">
          <div className="info-item">
            <strong>👤 Nome</strong>
            <p>{selectedPaciente.nome}</p>
          </div>
          <div className="info-item">
            <strong>🆔 CPF</strong>
            <p>{selectedPaciente.cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</p>
          </div>
          <div className="info-item">
            <strong>📅 Data de Nascimento</strong>
            <p>{isValid(dataNascimento) ? format(dataNascimento, 'dd/MM/yyyy', { locale: ptBR }) : 'Data inválida'}</p>
          </div>
          <div className="info-item">
            <strong>📍 Endereço</strong>
            <p>{selectedPaciente.endereco || 'Não informado'}</p>
          </div>
          <div className="info-item">
            <strong>📞 Telefone</strong>
            <p>{formatarTelefone(selectedPaciente.telefone)}</p>
          </div>
          <div className="info-item">
            <strong>✉️ Email</strong>
            <p>{selectedPaciente.email || 'Não informado'}</p>
          </div>
        </div>
      </div>
    );
  };

  // ========== RENDER HISTÓRICO DE ATENDIMENTO (VERSÃO ÚNICA CORRETA) ==========
  const renderHistoricoAtendimento = () => {
    if (!selectedPaciente || !selectedPaciente.historico?.length)
      return <p>Nenhum histórico de atendimento disponível.</p>;
    
    const historicoOrdenado = [...selectedPaciente.historico].sort((a, b) => 
      new Date(b.data) - new Date(a.data)
    );
    
    return (
      <div className="historico-atendimento">
        <h3>📚 Histórico de Atendimento</h3>
        <p className="ordenacao-info">📌 Clique em qualquer atendimento para ver os detalhes completos</p>
        
        <div className="atendimentos-lista">
          {historicoOrdenado.map((registro, index) => (
            <div
              key={index}
              className="atendimento-item clickable"
              onClick={() => {
                if (registro.dentista) {
                  handleAbrirAtendimentoOdontologico(registro);
                } else {
                  handleAbrirAtendimento(registro);
                }
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && 
                (registro.dentista ? handleAbrirAtendimentoOdontologico(registro) : handleAbrirAtendimento(registro))
              }
            >
              <div className="atendimento-data">
                <strong>📅 {formatarDataComHora(registro.data)}</strong>
                <span className="atendimento-badge" style={{
                  background: registro.dentista ? '#dbeafe' : '#f1f5f9',
                  color: registro.dentista ? '#3b82f6' : '#475569'
                }}>
                  {registro.dentista ? '🦷 Odontológico' : 
                   registro.psicologa ? '🧠 Psicológico' : 
                   '📋 Atendimento'}
                </span>
              </div>
              <div className="atendimento-info">
                {registro.dentista && <p><strong>🦷 Dentista:</strong> {registro.dentista}</p>}
                {registro.psicologa && <p><strong>🧠 Psicóloga:</strong> {registro.psicologa}</p>}
                <p><strong>📝 Descrição:</strong> {registro.descricao?.substring(0, 100)}...</p>
                {registro.odontograma?.procedimentos?.length > 0 && (
                  <p className="procedimentos-indicator">
                    <strong>🦷 Procedimentos:</strong> {registro.odontograma.procedimentos.length} procedimento(s)
                  </p>
                )}
                {registro.fichasPsicologicas && registro.fichasPsicologicas.length > 0 && (
                  <p className="fichas-indicator">
                    <strong>📋 Fichas:</strong> {registro.fichasPsicologicas.length} ficha(s) associada(s)
                  </p>
                )}
                <div className="atendimento-footer">
                  <span className="ver-mais">👆 Clique para ver detalhes completos</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {renderAtendimentoModal()}
        
        {/* Modal para atendimentos odontológicos */}
      {showAtendimentoOdontologicoModal && (
  <AtendimentoOdontologicoDetalhesDebug
    atendimento={selectedAtendimentoOdontologico}
    onClose={handleFecharAtendimentoOdontologicoModal}
  />
)}
      </div>
    );
  };

  const renderPlanoTratamento = () => {
    if (!selectedPaciente || !selectedPaciente.historico?.length)
      return <p>Nenhum plano de tratamento disponível.</p>;
    
    const allPlanoTratamento = selectedPaciente.historico
      .flatMap((registro) => registro.odontograma?.planoTratamento || [])
      .filter((item) => item);

    if (!allPlanoTratamento.length) return <p>Nenhum plano de tratamento registrado.</p>;

    return (
      <div className="plano-tratamento">
        <h3>📊 Plano de Tratamento</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="tratamento-tabela">
            <thead>
              <tr>
                <th>Tratamento</th>
                <th>Dente</th>
                <th>Valor (R$)</th>
                <th>Quantidade</th>
                <th>Valor Total (R$)</th>
              </tr>
            </thead>
            <tbody>
              {allPlanoTratamento.map((tratamento, index) => (
                <tr key={index}>
                  <td>{tratamento.tratamentoSugerido}</td>
                  <td>{tratamento.dente}</td>
                  <td>R$ {tratamento.valor?.toFixed(2) || '0.00'}</td>
                  <td>{tratamento.quantidade || 1}</td>
                  <td>R$ {tratamento.valorTotal?.toFixed(2) || '0.00'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderFichasPsicologicas = () => {
    if (userRole !== 'psicologa') {
      return (
        <div className="error-message">
          ⚠️ Acesso negado: Apenas psicólogos podem visualizar as fichas psicológicas.
        </div>
      );
    }
    if (!selectedPaciente) return <p>Selecione um paciente para ver as fichas psicológicas.</p>;
    
    const fichasParaRenderizar = removerDuplicatas(fichasPsicologicas);
    const fichasOrdenadas = [...fichasParaRenderizar].sort((a, b) => {
      const dataA = new Date(a.dataCriacao || a.data || 0);
      const dataB = new Date(b.dataCriacao || b.data || 0);
      return dataB - dataA;
    });
    
    return (
      <div className="fichas-psicologicas">
        <h3>🧠 Fichas Psicológicas</h3>
        <p className="ordenacao-info">📌 Clique em qualquer ficha para ver os detalhes completos</p>
        
        <div className="fichas-buttons">
          <button onClick={() => setShowForm('AnamneseInfantil')} className="ficha-button" disabled={loading}>
            👶 Anamnese Infantil
          </button>
          <button onClick={() => setShowForm('AnamneseAdulto')} className="ficha-button" disabled={loading}>
            👤 Anamnese Adulto
          </button>
          <button onClick={() => setShowForm('FichaSintese')} className="ficha-button" disabled={loading}>
            📊 Ficha Síntese
          </button>
          <button onClick={() => setShowForm('Evolucao')} className="ficha-button" disabled={loading}>
            📈 Evolução
          </button>
        </div>

        {showForm === 'AnamneseInfantil' && (
          <div style={{ marginTop: '20px' }}>
            <AnamneseInfantilForm
              pacienteId={selectedPaciente._id}
              fichaId={null}
              onSuccess={(data) => {
                handleFichaPsicologicaSubmit(data);
                setShowForm(null);
              }}
            />
          </div>
        )}
        
        {showForm === 'AnamneseAdulto' && (
          <div style={{ marginTop: '20px' }}>
            <AnamneseAdultoForm
              pacienteId={selectedPaciente._id}
              onSuccess={(data) => {
                handleFichaPsicologicaSubmit(data);
                setShowForm(null);
              }}
            />
          </div>
        )}
        
        {showForm === 'FichaSintese' && (
          <div style={{ marginTop: '20px' }}>
            <FichaSinteseForm
              pacienteId={selectedPaciente._id}
              onSuccess={(data) => {
                handleFichaPsicologicaSubmit(data);
                setShowForm(null);
              }}
            />
          </div>
        )}
        
        {showForm === 'Evolucao' && (
          <div style={{ marginTop: '20px' }}>
            <EvolucaoForm
              pacienteId={selectedPaciente._id}
              onSuccess={(data) => {
                handleFichaPsicologicaSubmit(data);
                setShowForm(null);
              }}
            />
          </div>
        )}

        {loading ? (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p>Carregando fichas...</p>
          </div>
        ) : fichasOrdenadas.length > 0 ? (
          <div className="fichas-grid">
            {fichasOrdenadas.map((ficha) => {
              const dataExibicao = ficha.dataCriacao || ficha.data || new Date().toISOString();
              
              return (
                <div 
                  key={ficha._id} 
                  className="ficha-card clickable"
                  onClick={() => handleAbrirFicha(ficha)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleAbrirFicha(ficha)}
                >
                  <div className="ficha-header">
                    <span className="ficha-tipo">
                      {ficha.tipo === 'AnamneseInfantil' && '👶'}
                      {ficha.tipo === 'AnamneseAdulto' && '👤'}
                      {ficha.tipo === 'FichaSintese' && '📊'}
                      {ficha.tipo === 'Evolucao' && '📈'} {ficha.tipo}
                    </span>
                    <span className="ficha-data">
                      {formatarDataComHora(dataExibicao)}
                    </span>
                  </div>
                  <div className="ficha-body">
                    <p><strong>Psicóloga:</strong> {ficha.psicologa || 'Não informado'}</p>
                    
                    {ficha.tipo === 'AnamneseInfantil' && ficha.anamneseInfantil && (
                      <>
                        <p><strong>Paciente:</strong> {ficha.anamneseInfantil.dadosIdentificacao?.nome || 'Não informado'}</p>
                        <p><strong>Motivo:</strong> {ficha.anamneseInfantil.motivoConsulta?.substring(0, 50)}...</p>
                      </>
                    )}
                    
                    {ficha.tipo === 'AnamneseAdulto' && ficha.anamneseAdulto && (
                      <>
                        <p><strong>Paciente:</strong> {ficha.anamneseAdulto.dadosIdentificacao?.nome || 'Não informado'}</p>
                        <p><strong>História:</strong> {ficha.anamneseAdulto.historiaDoencaAtual?.substring(0, 50)}...</p>
                      </>
                    )}
                    
                    {ficha.tipo === 'FichaSintese' && ficha.fichaSintese && (
                      <>
                        <p><strong>Queixa:</strong> {ficha.fichaSintese.queixaCliente?.substring(0, 50)}...</p>
                        <p><strong>Sessões:</strong> {ficha.fichaSintese.dadosProcesso?.totalSessoes || '0'}</p>
                      </>
                    )}
                    
                    {ficha.tipo === 'Evolucao' && ficha.evolucao && (
                      <>
                        <p><strong>Sessão:</strong> {ficha.evolucao.sessao || 'Não informado'}</p>
                        <p><strong>Evolução:</strong> {ficha.evolucao.evolucao?.substring(0, 50)}...</p>
                      </>
                    )}
                    
                    <div className="ficha-footer">
                      <span className="ver-mais">👆 Clique para ver detalhes completos</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ textAlign: 'center', padding: '30px', color: '#666' }}>
            Nenhuma ficha psicológica registrada para este paciente.
          </p>
        )}
        
        {renderFichaModal()}
      </div>
    );
  };

  // ========== RENDER PRINCIPAL ==========
  return (
    <div className="ProntuarioPaciente">
      <h2>📋 Prontuário do Paciente</h2>
      
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Carregando...</p>
        </div>
      )}
      
      {error && <div className="error-message">❌ {error}</div>}
      
      {!selectedPaciente && (
        <div className="search-container">
          <input
            type="text"
            placeholder="🔍 Pesquisar por nome ou CPF..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            disabled={loading}
          />
          
          {loading && searchQuery.length >= 2 && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div className="loading-spinner" style={{ width: '30px', height: '30px', margin: '0 auto' }}></div>
              <p style={{ marginTop: '10px', color: '#666' }}>Buscando...</p>
            </div>
          )}
          
          {paciente && !loading && (
            <div
              className="paciente-result"
              onClick={() => handlePacienteClick(paciente._id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handlePacienteClick(paciente._id)}
            >
              <div className="paciente-avatar">
                {paciente.foto ? (
                  <img 
                    src={getFotoUrl(paciente.foto)} 
                    alt={paciente.nome}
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
              <div className="paciente-info">
                <strong className="paciente-nome">{paciente.nome}</strong>
                <p className="paciente-cpf">
                  CPF: {paciente.cpf?.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}
                </p>
                {paciente.telefone && (
                  <p className="paciente-telefone">
                    📞 {formatarTelefone(paciente.telefone)}
                  </p>
                )}
              </div>
              <div className="paciente-select-icon">▶️</div>
            </div>
          )}
          
          {searchQuery.length >= 2 && !paciente && !loading && (
            <div style={{ 
              textAlign: 'center', 
              padding: '30px', 
              background: '#f8f9fa', 
              borderRadius: 'var(--border-radius)',
              marginTop: '20px'
            }}>
              <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '15px' }}>
                😕 Nenhum paciente encontrado para "{searchQuery}"
              </p>
              <button 
                onClick={() => navigate('/cadastrar-paciente')}
                className="btn-primary"
                style={{ width: 'auto', padding: '10px 20px' }}
              >
                ➕ Cadastrar Novo Paciente
              </button>
            </div>
          )}
        </div>
      )}

      {selectedPaciente && (
        <>
          <div className="paciente-header">
            <h3>{selectedPaciente.nome}</h3>
            <div className="header-actions">
              <button onClick={handleAtenderPaciente} className="atender-button" disabled={loading}>
                🏥 Registrar Atendimento
              </button>
              <button onClick={() => setSelectedPaciente(null)} className="back-button" disabled={loading}>
                ↩️ Voltar à Pesquisa
              </button>
            </div>
          </div>

          <div className="tabs">
            <button
              className={activeTab === 'dadosPessoais' ? 'active' : ''}
              onClick={() => setActiveTab('dadosPessoais')}
              disabled={loading}
            >
              📋 Dados Pessoais
            </button>
            <button
              className={activeTab === 'historicoAtendimento' ? 'active' : ''}
              onClick={() => setActiveTab('historicoAtendimento')}
              disabled={loading}
            >
              📚 Histórico
            </button>
            <button
              className={activeTab === 'planoTratamento' ? 'active' : ''}
              onClick={() => setActiveTab('planoTratamento')}
              disabled={loading}
            >
              📊 Plano de Tratamento
            </button>
            {userRole === 'psicologa' && (
              <button
                className={activeTab === 'fichasPsicologicas' ? 'active' : ''}
                onClick={() => setActiveTab('fichasPsicologicas')}
                disabled={loading}
              >
                🧠 Fichas Psicológicas
              </button>
            )}
          </div>

          <div className="tab-content">
            {activeTab === 'dadosPessoais' && renderDadosPessoais()}
            {activeTab === 'historicoAtendimento' && renderHistoricoAtendimento()}
            {activeTab === 'planoTratamento' && renderPlanoTratamento()}
            {activeTab === 'fichasPsicologicas' && renderFichasPsicologicas()}
          </div>
        </>
      )}
    </div>
  );
};

export default ProntuarioPaciente;