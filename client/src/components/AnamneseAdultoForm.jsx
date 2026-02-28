import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './AnamneseAdultoForm.css';

const AnamneseAdultoForm = ({ pacienteId, onSuccess }) => {
  const [formData, setFormData] = useState({
    tipo: 'AnamneseAdulto',
    pacienteId,
    data: new Date().toISOString().split('T')[0],
    dadosIdentificacao: {
      nome: '',
      sexo: '',
      idade: '',
      dataNascimento: '',
      estadoCivil: '',
      filhos: 'Não',
      quantidadeFilhos: '',
      profissao: '',
      ocupacaoAtual: '',
      escolaridade: '',
      religiao: '',
      endereco: '',
      bairro: '',
      cidade: '',
      estado: '',
      telefone: '',
    },
    psicoterapiaAnterior: {
      submetido: 'Não',
      tempoAtras: '',
      duracaoTratamento: '',
    },
    historiaDoencaAtual: '',
    dadosPessoais: {
      genetograma: '',
      infancia: '',
      escolaridade: '',
      vidaSexual: '',
      vidaSocialRelacionamentos: '',
      habitos: '',
      vidaProfissional: '',
      familiaNuclear: '',
    },
    saudeFisica: '',
    antecedentesFamiliares: '',
    examePsicologico: '',
    impressaoDiagnostica: '',
    planoTerapeutico: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Função para converter sexo do formulário para o backend
  const convertSexoToBackend = (sexo) => {
    if (sexo === 'M') return 'Masculino';
    if (sexo === 'F') return 'Feminino';
    return sexo;
  };

  // Preencher dados do paciente
  useEffect(() => {
    const fetchPaciente = async () => {
      try {
        const response = await api.get(`/pacientes/${pacienteId}`);
        const { nome, dataNascimento, endereco, telefone } = response.data;
        
        // Calcular idade
        const idade = dataNascimento ? calcularIdade(dataNascimento) : '';
        
        setFormData(prev => ({
          ...prev,
          dadosIdentificacao: {
            ...prev.dadosIdentificacao,
            nome,
            dataNascimento: dataNascimento ? new Date(dataNascimento).toISOString().split('T')[0] : '',
            idade,
            endereco: endereco || '',
            telefone: telefone || '',
          },
        }));
      } catch (err) {
        console.error('Erro ao buscar paciente:', err);
        setError('Erro ao carregar dados do paciente.');
      }
    };
    if (pacienteId) {
      fetchPaciente();
    }
  }, [pacienteId]);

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

  const handleChange = (e, section, subsection) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev };
      if (subsection) {
        newData[section][subsection][name] = value;
      } else if (section) {
        newData[section][name] = value;
      } else {
        newData[name] = value;
      }
      return newData;
    });
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.dadosIdentificacao.nome) {
      errors.push('Nome é obrigatório');
    }
    if (!formData.dadosIdentificacao.sexo) {
      errors.push('Sexo é obrigatório');
    }
    if (!formData.dadosIdentificacao.dataNascimento) {
      errors.push('Data de nascimento é obrigatória');
    }
    if (!formData.historiaDoencaAtual) {
      errors.push('História da doença atual é obrigatória');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validação
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Preparar dados para envio - ESTRUTURA CORRETA para o backend
      const dataToSend = {
        pacienteId,
        tipo: 'AnamneseAdulto',
        psicologa: localStorage.getItem('userEmail') || 'Psicóloga não informada',
        data: new Date().toISOString(),
        // TODOS os dados da anamnese adulto dentro do objeto anamneseAdulto
        anamneseAdulto: {
          data: new Date().toISOString(),
          dadosIdentificacao: {
            nome: formData.dadosIdentificacao.nome,
            sexo: convertSexoToBackend(formData.dadosIdentificacao.sexo),
            idade: parseInt(formData.dadosIdentificacao.idade) || 0,
            dataNascimento: formData.dadosIdentificacao.dataNascimento,
            estadoCivil: formData.dadosIdentificacao.estadoCivil || '',
            filhos: formData.dadosIdentificacao.filhos,
            quantidadeFilhos: formData.dadosIdentificacao.filhos === 'Sim' 
              ? parseInt(formData.dadosIdentificacao.quantidadeFilhos) || 0 
              : 0,
            profissao: formData.dadosIdentificacao.profissao || '',
            ocupacaoAtual: formData.dadosIdentificacao.ocupacaoAtual || '',
            escolaridade: formData.dadosIdentificacao.escolaridade || '',
            religiao: formData.dadosIdentificacao.religiao || '',
            endereco: formData.dadosIdentificacao.endereco || '',
            bairro: formData.dadosIdentificacao.bairro || '',
            cidade: formData.dadosIdentificacao.cidade || '',
            estado: formData.dadosIdentificacao.estado || '',
            telefone: formData.dadosIdentificacao.telefone || '',
          },
          psicoterapiaAnterior: {
            submetido: formData.psicoterapiaAnterior.submetido,
            tempoAtras: formData.psicoterapiaAnterior.tempoAtras || '',
            duracaoTratamento: formData.psicoterapiaAnterior.duracaoTratamento || '',
          },
          historiaDoencaAtual: formData.historiaDoencaAtual,
          dadosPessoais: {
            genetograma: formData.dadosPessoais.genetograma || '',
            infancia: formData.dadosPessoais.infancia || '',
            escolaridade: formData.dadosPessoais.escolaridade || '',
            vidaSexual: formData.dadosPessoais.vidaSexual || '',
            vidaSocialRelacionamentos: formData.dadosPessoais.vidaSocialRelacionamentos || '',
            habitos: formData.dadosPessoais.habitos || '',
            vidaProfissional: formData.dadosPessoais.vidaProfissional || '',
            familiaNuclear: formData.dadosPessoais.familiaNuclear || '',
          },
          saudeFisica: formData.saudeFisica || '',
          antecedentesFamiliares: formData.antecedentesFamiliares || '',
          examePsicologico: formData.examePsicologico || '',
          impressaoDiagnostica: formData.impressaoDiagnostica || '',
          planoTerapeutico: formData.planoTerapeutico || '',
        }
      };

      console.log('📤 Enviando dados:', JSON.stringify(dataToSend, null, 2));

      const response = await api.post('/fichasPsicologicas', dataToSend);
      
      console.log('✅ Ficha criada:', response.data);
      setSuccess('✅ Ficha de anamnese adulto criada com sucesso!');
      
      // Limpar campos não essenciais
      setFormData(prev => ({
        ...prev,
        historiaDoencaAtual: '',
        dadosPessoais: {
          genetograma: '',
          infancia: '',
          escolaridade: '',
          vidaSexual: '',
          vidaSocialRelacionamentos: '',
          habitos: '',
          vidaProfissional: '',
          familiaNuclear: '',
        },
        saudeFisica: '',
        antecedentesFamiliares: '',
        examePsicologico: '',
        impressaoDiagnostica: '',
        planoTerapeutico: '',
      }));
      
      // Chamar callback de sucesso
      if (onSuccess) {
        onSuccess(response.data);
      }
      
    } catch (err) {
      console.error('❌ Erro ao criar ficha:', err);
      
      let errorMessage = 'Erro ao criar ficha.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="AnamneseAdultoForm">
      <h2>📋 Anamnese Adulto</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Salvando ficha...</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>1. Dados de Identificação</h3>
          
          <div className="form-group">
            <label>Nome:</label>
            <input
              type="text"
              name="nome"
              value={formData.dadosIdentificacao.nome}
              onChange={(e) => handleChange(e, 'dadosIdentificacao')}
              required
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Sexo:</label>
              <select
                name="sexo"
                value={formData.dadosIdentificacao.sexo}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                required
                disabled={loading}
              >
                <option value="">Selecione</option>
                <option value="M">Masculino</option>
                <option value="F">Feminino</option>
              </select>
            </div>

            <div className="form-group">
              <label>Idade:</label>
              <input
                type="number"
                name="idade"
                value={formData.dadosIdentificacao.idade}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                required
                disabled={loading}
                readOnly
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Data de Nascimento:</label>
              <input
                type="date"
                name="dataNascimento"
                value={formData.dadosIdentificacao.dataNascimento}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Estado Civil:</label>
              <input
                type="text"
                name="estadoCivil"
                value={formData.dadosIdentificacao.estadoCivil}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Filhos:</label>
              <select
                name="filhos"
                value={formData.dadosIdentificacao.filhos}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              >
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
              </select>
            </div>

            {formData.dadosIdentificacao.filhos === 'Sim' && (
              <div className="form-group">
                <label>Quantidade de Filhos:</label>
                <input
                  type="number"
                  name="quantidadeFilhos"
                  value={formData.dadosIdentificacao.quantidadeFilhos}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                  disabled={loading}
                />
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Profissão:</label>
              <input
                type="text"
                name="profissao"
                value={formData.dadosIdentificacao.profissao}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Ocupação Atual:</label>
              <input
                type="text"
                name="ocupacaoAtual"
                value={formData.dadosIdentificacao.ocupacaoAtual}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Escolaridade:</label>
              <input
                type="text"
                name="escolaridade"
                value={formData.dadosIdentificacao.escolaridade}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Religião:</label>
              <input
                type="text"
                name="religiao"
                value={formData.dadosIdentificacao.religiao}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Endereço:</label>
            <input
              type="text"
              name="endereco"
              value={formData.dadosIdentificacao.endereco}
              onChange={(e) => handleChange(e, 'dadosIdentificacao')}
              disabled={loading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Bairro:</label>
              <input
                type="text"
                name="bairro"
                value={formData.dadosIdentificacao.bairro}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Cidade:</label>
              <input
                type="text"
                name="cidade"
                value={formData.dadosIdentificacao.cidade}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Estado:</label>
              <input
                type="text"
                name="estado"
                value={formData.dadosIdentificacao.estado}
                onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Telefone:</label>
            <input
              type="text"
              name="telefone"
              value={formData.dadosIdentificacao.telefone}
              onChange={(e) => handleChange(e, 'dadosIdentificacao')}
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>2. Psicoterapia Anterior</h3>
          
          <div className="form-group">
            <label>Submetido a Psicoterapia:</label>
            <select
              name="submetido"
              value={formData.psicoterapiaAnterior.submetido}
              onChange={(e) => handleChange(e, 'psicoterapiaAnterior')}
              disabled={loading}
            >
              <option value="Não">Não</option>
              <option value="Sim">Sim</option>
            </select>
          </div>

          {formData.psicoterapiaAnterior.submetido === 'Sim' && (
            <>
              <div className="form-group">
                <label>Tempo Atrás:</label>
                <input
                  type="text"
                  name="tempoAtras"
                  value={formData.psicoterapiaAnterior.tempoAtras}
                  onChange={(e) => handleChange(e, 'psicoterapiaAnterior')}
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label>Duração do Tratamento:</label>
                <input
                  type="text"
                  name="duracaoTratamento"
                  value={formData.psicoterapiaAnterior.duracaoTratamento}
                  onChange={(e) => handleChange(e, 'psicoterapiaAnterior')}
                  disabled={loading}
                />
              </div>
            </>
          )}
        </div>

        <div className="form-section">
          <h3>3. História da Doença Atual</h3>
          <textarea
            name="historiaDoencaAtual"
            value={formData.historiaDoencaAtual}
            onChange={(e) => handleChange(e)}
            required
            rows="5"
            disabled={loading}
            placeholder="Descreva detalhadamente a história da doença atual..."
          />
        </div>

        <div className="form-section">
          <h3>4. Dados Pessoais</h3>
          
          <div className="form-group">
            <label>Genetograma:</label>
            <textarea
              name="genetograma"
              value={formData.dadosPessoais.genetograma}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Infância:</label>
            <textarea
              name="infancia"
              value={formData.dadosPessoais.infancia}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Escolaridade:</label>
            <textarea
              name="escolaridade"
              value={formData.dadosPessoais.escolaridade}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Vida Sexual:</label>
            <textarea
              name="vidaSexual"
              value={formData.dadosPessoais.vidaSexual}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Vida Social e Relacionamentos:</label>
            <textarea
              name="vidaSocialRelacionamentos"
              value={formData.dadosPessoais.vidaSocialRelacionamentos}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Hábitos:</label>
            <textarea
              name="habitos"
              value={formData.dadosPessoais.habitos}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Vida Profissional:</label>
            <textarea
              name="vidaProfissional"
              value={formData.dadosPessoais.vidaProfissional}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Família Nuclear:</label>
            <textarea
              name="familiaNuclear"
              value={formData.dadosPessoais.familiaNuclear}
              onChange={(e) => handleChange(e, 'dadosPessoais')}
              rows="3"
              disabled={loading}
            />
          </div>
        </div>

        <div className="form-section">
          <h3>5. Saúde Física</h3>
          <textarea
            name="saudeFisica"
            value={formData.saudeFisica}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Descreva o estado de saúde física do paciente..."
          />
        </div>

        <div className="form-section">
          <h3>6. Antecedentes Familiares</h3>
          <textarea
            name="antecedentesFamiliares"
            value={formData.antecedentesFamiliares}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Descreva os antecedentes familiares relevantes..."
          />
        </div>

        <div className="form-section">
          <h3>7. Exame Psicológico</h3>
          <textarea
            name="examePsicologico"
            value={formData.examePsicologico}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Descreva os resultados do exame psicológico..."
          />
        </div>

        <div className="form-section">
          <h3>8. Impressão Diagnóstica</h3>
          <textarea
            name="impressaoDiagnostica"
            value={formData.impressaoDiagnostica}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Descreva a impressão diagnóstica..."
          />
        </div>

        <div className="form-section">
          <h3>9. Plano Terapêutico</h3>
          <textarea
            name="planoTerapeutico"
            value={formData.planoTerapeutico}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Descreva o plano terapêutico proposto..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Salvando...' : '💾 Salvar Ficha'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AnamneseAdultoForm;