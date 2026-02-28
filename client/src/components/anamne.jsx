import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './AnamneseInfantilForm.css';

const initialFormData = {
  tipo: 'AnamneseInfantil',
  pacienteId: '',
  data: new Date().toISOString().split('T')[0],
  dadosIdentificacao: {
    nome: '',
    sexo: '',
    cor: '',
    religiao: '',
    idade: '',
    dataNascimento: '',
    escolaridade: '',
    escola: '',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: '',
    telefone: '',
    encaminhadoPor: '',
    triagemRealizadaPor: '',
    anamneseRealizadaPor: '',
  },
  dadosFamiliares: {
    nomeMae: '',
    idadeMae: '',
    escolaridadeMae: '',
    profissaoMae: '',
    localTrabalhoMae: '',
    enderecoProfissionalMae: '',
    telefoneMae: '',
    nomePai: '',
    idadePai: '',
    escolaridadePai: '',
    profissaoPai: '',
    localTrabalhoPai: '',
    enderecoProfissionalPai: '',
    telefonePai: '',
    resideCom: '',
    resideComOutros: '',
  },
  genetograma: '',
  motivoConsulta: '',
  situacaoPassada: {
    concepcao: { desejada: '', sexoDesejado: '', outros: '' },
    caracteristicasGravidez: {
      doenca: false,
      acidente: false,
      hemorragias: false,
      convulsao: false,
      rubeola: false,
      medicacao: false,
      cirurgia: false,
      raioX: false,
      outra: '',
    },
    parto: { local: '', outroLocal: '', tipo: '', outroTipo: '' },
    corBebe: { cor: '', outraCor: '', anoxia: false, apgar: '' },
    alimentacao: {
      succao: '',
      problemas: {
        inapetencia: false,
        rejeicao: false,
        exagero: false,
        vomitos: false,
        diarreia: false,
        prisaoVentre: false,
      },
      mamouPeitoAte: '',
      outros: '',
    },
    sono: {
      dormeBem: false,
      acordaNoite: false,
      mexeDemais: false,
      falaGritaDormindo: false,
      camaPais: false,
      rangeDentes: false,
      dormeCom: '',
      sonambulo: false,
      terrorNoturno: false,
      outros: '',
    },
  },
  desenvolvimentoFisicoPsicomotor: {
    babouAte: '',
    fixouCabeca: '',
    sentou: '',
    ficouPe: '',
    engatinhou: '',
    andou: '',
    caiaFrequencia: '',
    maoInicial: '',
    maoAtual: '',
    controleEsfincteriano: {
      vesicalDiurno: '',
      vesicalNoturno: '',
      anal: '',
      processo: '',
    },
    desenvolvimentoLinguagem: {
      falou: '',
      primeiraPalavra: '',
      dificuldadeFala: '',
      dificuldadeFalaDescricao: '',
    },
    inicioDenticao: '',
    tiquesManipulacoes: {
      chupaBico: 'Não',
      chupaBicoEpoca: '',
      chupaDedo: 'Não',
      chupaDedoEpoca: '',
      roiUnhas: 'Não',
      roiUnhasEpoca: '',
      arrancaCabelos: 'Não',
      arrancaCabelosEpoca: '',
      puxaOrelhas: 'Não',
      puxaOrelhasEpoca: '',
      mordeLabios: 'Não',
      mordeLabiosEpoca: '',
      piscaOlhos: 'Não',
      piscaOlhosEpoca: '',
    },
    sexualidade: {
      curiosidade: 'Não',
      curiosidadeEpoca: '',
      orientacaoAdequada: 'Não',
      orientacaoEpoca: '',
      masturbacao: 'Não',
      masturbacaoEpoca: '',
      outros: '',
    },
    escolaridade: {
      gostaEstudar: 'Não',
      gostaEstudarDescricao: '',
      recebeAjuda: 'Não',
      recebeAjudaDescricao: '',
      falhaPedagogica: 'Não',
      falhaPedagogicaDescricao: '',
      dificuldades: 'Não',
      dificuldadesDescricao: '',
      leitura: 'Não',
      leituraDescricao: '',
      escrita: 'Não',
      escritaDescricao: '',
      calculos: 'Não',
      calculosDescricao: '',
      repetiuAno: 'Não',
      repetiuAnoDescricao: '',
      gostaEscola: 'Não',
      gostaEscolaDescricao: '',
      relacionamentoColegas: '',
      relacionamentoProfessores: '',
      outros: '',
    },
    saudeDoenca: {
      meningite: 'Não',
      meningiteEpoca: '',
      encefalite: 'Não',
      encefaliteEpoca: '',
      lesaoCerebral: 'Não',
      lesaoCerebralEpoca: '',
      dorOuvido: 'Não',
      dorOuvidoEpoca: '',
      dorGarganta: 'Não',
      dorGargantaEpoca: '',
      hospitalizacao: 'Não',
      hospitalizacaoEpoca: '',
      febresAltas: 'Não',
      febresAltasEpoca: '',
      convulsao: 'Não',
      convulsaoEpoca: '',
      desmaios: 'Não',
      desmaiosEpoca: '',
      fraturas: 'Não',
      fraturasEpoca: '',
      malaria: 'Não',
      malariaEpoca: '',
      dengue: 'Não',
      dengueEpoca: '',
      outros: '',
    },
    doencasInfantis: {
      caxumba: 'Não',
      caxumbaEpoca: '',
      catapora: 'Não',
      cataporaEpoca: '',
      sarampo: 'Não',
      sarampoEpoca: '',
      rubeola: 'Não',
      rubeolaEpoca: '',
      coqueluche: 'Não',
      coquelucheEpoca: '',
      asma: 'Não',
      asmaEpoca: '',
      outras: '',
      especificacoes: '',
    },
  },
  situacaoFamiliar: {
    paisCasados: 'Não',
    paisCasadosTempo: '',
    paisVivemJuntos: 'Não',
    paisVivemJuntosTempo: '',
    paisSeparadosSemCompanheiro: 'Não',
    paisSeparadosSemCompanheiroTempo: '',
    maeCompanheiro: 'Não',
    maeCompanheiroTempo: '',
    paiCompanheira: 'Não',
    paiCompanheiraTempo: '',
    maeViuva: 'Não',
    maeViuvaTempo: '',
    paiViuvo: 'Não',
    paiViuvoTempo: '',
    maeSolteira: 'Não',
    maeSolteiraTempo: '',
    paiSolteiro: 'Não',
    paiSolteiroTempo: '',
    paisAdotivos: 'Não',
    paisAdotivosTempo: '',
    semPais: 'Não',
    semPaisTempo: '',
    institucionalizado: 'Não',
    institucionalizadoTempo: '',
    moraComPais: 'Não',
    moraComPaisTempo: '',
    moraCasaPropria: 'Não',
    moraCasaPropriaTempo: '',
    moraCasaAlugada: 'Não',
    moraCasaAlugadaTempo: '',
    moraEmPecas: 'Não',
    moraEmPecasTempo: '',
    moraComParentes: 'Não',
    moraComParentesTempo: '',
    outros: '',
  },
  exameFuncoesEgo: {
    consciencia: '',
    pensamento: '',
    comportamento: '',
    atencao: '',
    sensoPercepcao: '',
    orientacao: '',
    juizoCritico: '',
    inteligencia: '',
    memoria: '',
    vivenciasTempoEspaco: '',
    afeto: '',
    linguagem: '',
    esquemaCorporal: '',
  },
  hipotesesDiagnosticas: '',
  examesSubsidiarios: '',
  diagnostico: '',
  objetivosAtendimento: '',
};

const AnamneseInfantilForm = ({ pacienteId, fichaId, onSuccess }) => {
  const [formData, setFormData] = useState({ ...initialFormData, pacienteId });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState({
    dadosIdentificacao: false,
    dadosFamiliares: true,
    situacaoPassada: true,
    desenvolvimentoFisicoPsicomotor: true,
    situacaoFamiliar: true,
    exameFuncoesEgo: true,
  });

  const calculateProgress = () => {
    const requiredFields = [
      formData.dadosIdentificacao.nome,
      formData.dadosIdentificacao.sexo,
      formData.dadosIdentificacao.idade,
      formData.dadosIdentificacao.dataNascimento,
      formData.motivoConsulta,
    ];
    const filledFields = requiredFields.filter(field => field).length;
    return (filledFields / requiredFields.length) * 100;
  };

  useEffect(() => {
    const fetchPaciente = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/pacientes/${pacienteId}`);
        const { nome, dataNascimento, endereco, telefone, email } = response.data;
        const idade = calcularIdade(dataNascimento);
        setFormData(prev => ({
          ...prev,
          dadosIdentificacao: {
            ...prev.dadosIdentificacao,
            nome,
            dataNascimento: dataNascimento ? new Date(dataNascimento).toISOString().split('T')[0] : '',
            endereco,
            telefone,
            email,
            idade: idade.toString(),
          },
        }));
      } catch (err) {
        console.error('Erro ao buscar paciente:', err);
        setErrors({ global: err.response?.data?.message || 'Erro ao carregar dados do paciente.' });
      } finally {
        setLoading(false);
      }
    };

    const fetchFicha = async () => {
      if (fichaId) {
        setLoading(true);
        try {
          const response = await api.get(`/fichasPsicologicas/${fichaId}`);
          setFormData({ ...initialFormData, ...response.data.anamneseInfantil, pacienteId, tipo: 'AnamneseInfantil', data: response.data.dataCriacao });
        } catch (err) {
          console.error('Erro ao buscar ficha:', err);
          setErrors({ global: err.response?.data?.message || 'Erro ao carregar ficha existente.' });
        } finally {
          setLoading(false);
        }
      }
    };

    if (pacienteId) fetchPaciente();
    if (fichaId) fetchFicha();
  }, [pacienteId, fichaId]);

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

  const validateForm = () => {
    const newErrors = {};
    if (!formData.dadosIdentificacao.nome) newErrors.nome = 'Nome é obrigatório';
    if (!formData.dadosIdentificacao.sexo) newErrors.sexo = 'Sexo é obrigatório';
    if (!formData.dadosIdentificacao.idade) newErrors.idade = 'Idade é obrigatória';
    if (!formData.dadosIdentificacao.dataNascimento) newErrors.dataNascimento = 'Data de Nascimento é obrigatória';
    if (!formData.motivoConsulta) newErrors.motivoConsulta = 'Motivo da Consulta é obrigatório';
    return newErrors;
  };

  const handleChange = (e, section, subsection, subsubsection) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => {
      const newData = { ...prev };
      if (section === 'dadosIdentificacao' && name === 'dataNascimento' && value) {
        newData.dadosIdentificacao.idade = calcularIdade(value).toString();
      }
      if (subsubsection) {
        newData[section][subsection][subsubsection][name] = type === 'checkbox' ? checked : value;
      } else if (subsection) {
        newData[section][subsection][name] = type === 'checkbox' ? checked : value;
      } else if (section) {
        newData[section][name] = type === 'checkbox' ? checked : value;
      } else {
        newData[name] = type === 'checkbox' ? checked : value;
      }
      return newData;
    });
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        pacienteId: formData.pacienteId,
        tipo: 'AnamneseInfantil',
        data: formData.data,
        anamneseInfantil: formData,
      };
      const response = fichaId
        ? await api.put(`/fichasPsicologicas/${fichaId}`, payload)
        : await api.post('/fichasPsicologicas', payload);
      setSuccess(fichaId ? 'Ficha atualizada com sucesso!' : 'Ficha criada com sucesso!');
      setErrors({});
      setFormData({ ...initialFormData, pacienteId });
      onSuccess(response.data);
    } catch (err) {
      console.error('Erro ao salvar ficha:', err);
      setErrors({ global: err.response?.data?.message || 'Erro ao salvar ficha.' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({ ...initialFormData, pacienteId });
    setErrors({});
    setSuccess('');
  };

  const toggleSection = (section) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="AnamneseInfantilForm">
      <h2>Anamnese Infantil/Adolescente</h2>
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${calculateProgress()}%` }}></div>
      </div>
      {errors.global && <p className="error">{errors.global}</p>}
      {success && <p className="success">{success}</p>}
      {loading && <p className="loading">Carregando...</p>}
      <form onSubmit={handleSubmit}>
        <div className={`form-section ${collapsedSections.dadosIdentificacao ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('dadosIdentificacao')}>
            1. Dados de Identificação
          </h3>
          {!collapsedSections.dadosIdentificacao && (
            <>
              <label>
                Nome:
                <input
                  type="text"
                  name="nome"
                  value={formData.dadosIdentificacao.nome}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                  required
                  className={errors.nome ? 'input-error' : ''}
                />
                {errors.nome && <span className="error">{errors.nome}</span>}
              </label>
              <label>
                Sexo:
                <select
                  name="sexo"
                  value={formData.dadosIdentificacao.sexo}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                  required
                  className={errors.sexo ? 'input-error' : ''}
                >
                  <option value="">Selecione</option>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                </select>
                {errors.sexo && <span className="error">{errors.sexo}</span>}
              </label>
              <label>
                Data de Nascimento:
                <input
                  type="date"
                  name="dataNascimento"
                  value={formData.dadosIdentificacao.dataNascimento}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                  required
                  className={errors.dataNascimento ? 'input-error' : ''}
                />
                {errors.dataNascimento && <span className="error">{errors.dataNascimento}</span>}
              </label>
              <label>
                Idade:
                <input
                  type="number"
                  name="idade"
                  value={formData.dadosIdentificacao.idade}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                  required
                  className={errors.idade ? 'input-error' : ''}
                  readOnly
                />
                {errors.idade && <span className="error">{errors.idade}</span>}
              </label>
              <label>
                Cor:
                <input
                  type="text"
                  name="cor"
                  value={formData.dadosIdentificacao.cor}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Religião:
                <input
                  type="text"
                  name="religiao"
                  value={formData.dadosIdentificacao.religiao}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Escolaridade:
                <input
                  type="text"
                  name="escolaridade"
                  value={formData.dadosIdentificacao.escolaridade}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Escola:
                <input
                  type="text"
                  name="escola"
                  value={formData.dadosIdentificacao.escola}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Endereço:
                <input
                  type="text"
                  name="endereco"
                  value={formData.dadosIdentificacao.endereco}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Bairro:
                <input
                  type="text"
                  name="bairro"
                  value={formData.dadosIdentificacao.bairro}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Cidade:
                <input
                  type="text"
                  name="cidade"
                  value={formData.dadosIdentificacao.cidade}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Estado:
                <input
                  type="text"
                  name="estado"
                  value={formData.dadosIdentificacao.estado}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Telefone:
                <input
                  type="text"
                  name="telefone"
                  value={formData.dadosIdentificacao.telefone}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Encaminhado Por:
                <input
                  type="text"
                  name="encaminhadoPor"
                  value={formData.dadosIdentificacao.encaminhadoPor}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Triagem Realizada Por:
                <input
                  type="text"
                  name="triagemRealizadaPor"
                  value={formData.dadosIdentificacao.triagemRealizadaPor}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
              <label>
                Anamnese Realizada Por:
                <input
                  type="text"
                  name="anamneseRealizadaPor"
                  value={formData.dadosIdentificacao.anamneseRealizadaPor}
                  onChange={(e) => handleChange(e, 'dadosIdentificacao')}
                />
              </label>
            </>
          )}
        </div>
        <div className={`form-section ${collapsedSections.dadosFamiliares ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('dadosFamiliares')}>
            2. Dados Familiares
          </h3>
          {!collapsedSections.dadosFamiliares && (
            <>
              <label>
                Nome da Mãe:
                <input
                  type="text"
                  name="nomeMae"
                  value={formData.dadosFamiliares.nomeMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Idade da Mãe:
                <input
                  type="number"
                  name="idadeMae"
                  value={formData.dadosFamiliares.idadeMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Escolaridade da Mãe:
                <input
                  type="text"
                  name="escolaridadeMae"
                  value={formData.dadosFamiliares.escolaridadeMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Profissão da Mãe:
                <input
                  type="text"
                  name="profissaoMae"
                  value={formData.dadosFamiliares.profissaoMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Local de Trabalho da Mãe:
                <input
                  type="text"
                  name="localTrabalhoMae"
                  value={formData.dadosFamiliares.localTrabalhoMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Endereço Profissional da Mãe:
                <input
                  type="text"
                  name="enderecoProfissionalMae"
                  value={formData.dadosFamiliares.enderecoProfissionalMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Telefone da Mãe:
                <input
                  type="text"
                  name="telefoneMae"
                  value={formData.dadosFamiliares.telefoneMae}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Nome do Pai:
                <input
                  type="text"
                  name="nomePai"
                  value={formData.dadosFamiliares.nomePai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Idade do Pai:
                <input
                  type="number"
                  name="idadePai"
                  value={formData.dadosFamiliares.idadePai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Escolaridade do Pai:
                <input
                  type="text"
                  name="escolaridadePai"
                  value={formData.dadosFamiliares.escolaridadePai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Profissão do Pai:
                <input
                  type="text"
                  name="profissaoPai"
                  value={formData.dadosFamiliares.profissaoPai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Local de Trabalho do Pai:
                <input
                  type="text"
                  name="localTrabalhoPai"
                  value={formData.dadosFamiliares.localTrabalhoPai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Endereço Profissional do Pai:
                <input
                  type="text"
                  name="enderecoProfissionalPai"
                  value={formData.dadosFamiliares.enderecoProfissionalPai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Telefone do Pai:
                <input
                  type="text"
                  name="telefonePai"
                  value={formData.dadosFamiliares.telefonePai}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
              <label>
                Reside com:
                <select
                  name="resideCom"
                  value={formData.dadosFamiliares.resideCom}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                >
                  <option value="">Selecione</option>
                  <option value="Pais">Pais</option>
                  <option value="Pai">Pai</option>
                  <option value="Mae">Mãe</option>
                  <option value="Parentes">Parentes</option>
                  <option value="Outros">Outros</option>
                </select>
              </label>
              <label>
                Reside com (Outros):
                <input
                  type="text"
                  name="resideComOutros"
                  value={formData.dadosFamiliares.resideComOutros}
                  onChange={(e) => handleChange(e, 'dadosFamiliares')}
                />
              </label>
            </>
          )}
        </div>
        <div className={`form-section ${collapsedSections.situacaoPassada ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('situacaoPassada')}>
            3. Situação Passada
          </h3>
          {!collapsedSections.situacaoPassada && (
            <>
              <h4>Concepção</h4>
              <label>
                Concepção Desejada:
                <select
                  name="desejada"
                  value={formData.situacaoPassada.concepcao.desejada}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'concepcao')}
                >
                  <option value="">Selecione</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </label>
              <label>
                Sexo Desejado:
                <select
                  name="sexoDesejado"
                  value={formData.situacaoPassada.concepcao.sexoDesejado}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'concepcao')}
                >
                  <option value="">Selecione</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </label>
              <label>
                Outros (Concepção):
                <input
                  type="text"
                  name="outros"
                  value={formData.situacaoPassada.concepcao.outros}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'concepcao')}
                />
              </label>
              <h4>Características da Gravidez</h4>
              <label>
                Doença:
                <input
                  type="checkbox"
                  name="doenca"
                  checked={formData.situacaoPassada.caracteristicasGravidez.doenca}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Acidente:
                <input
                  type="checkbox"
                  name="acidente"
                  checked={formData.situacaoPassada.caracteristicasGravidez.acidente}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Hemorragias:
                <input
                  type="checkbox"
                  name="hemorragias"
                  checked={formData.situacaoPassada.caracteristicasGravidez.hemorragias}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Convulsão:
                <input
                  type="checkbox"
                  name="convulsao"
                  checked={formData.situacaoPassada.caracteristicasGravidez.convulsao}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Rubéola:
                <input
                  type="checkbox"
                  name="rubeola"
                  checked={formData.situacaoPassada.caracteristicasGravidez.rubeola}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Medicação:
                <input
                  type="checkbox"
                  name="medicacao"
                  checked={formData.situacaoPassada.caracteristicasGravidez.medicacao}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Cirurgia:
                <input
                  type="checkbox"
                  name="cirurgia"
                  checked={formData.situacaoPassada.caracteristicasGravidez.cirurgia}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Raio-X:
                <input
                  type="checkbox"
                  name="raioX"
                  checked={formData.situacaoPassada.caracteristicasGravidez.raioX}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <label>
                Outra (Gravidez):
                <input
                  type="text"
                  name="outra"
                  value={formData.situacaoPassada.caracteristicasGravidez.outra}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'caracteristicasGravidez')}
                />
              </label>
              <h4>Parto</h4>
              <label>
                Local do Parto:
                <select
                  name="local"
                  value={formData.situacaoPassada.parto.local}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'parto')}
                >
                  <option value="">Selecione</option>
                  <option value="Em casa">Em casa</option>
                  <option value="Hospital">Hospital</option>
                  <option value="Outro">Outro</option>
                </select>
              </label>
              <label>
                Outro Local (Parto):
                <input
                  type="text"
                  name="outroLocal"
                  value={formData.situacaoPassada.parto.outroLocal}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'parto')}
                />
              </label>
              <label>
                Tipo de Parto:
                <select
                  name="tipo"
                  value={formData.situacaoPassada.parto.tipo}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'parto')}
                >
                  <option value="">Selecione</option>
                  <option value="Prematuro">Prematuro</option>
                  <option value="A Termo">A Termo</option>
                  <option value="Rápido">Rápido</option>
                  <option value="Demorado">Demorado</option>
                  <option value="Induzido">Induzido</option>
                  <option value="Cesárea">Cesárea</option>
                  <option value="Fórceps">Fórceps</option>
                  <option value="Outro">Outro</option>
                </select>
              </label>
              <label>
                Outro Tipo (Parto):
                <input
                  type="text"
                  name="outroTipo"
                  value={formData.situacaoPassada.parto.outroTipo}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'parto')}
                />
              </label>
              <h4>Cor do Bebê</h4>
              <label>
                Cor:
                <select
                  name="cor"
                  value={formData.situacaoPassada.corBebe.cor}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'corBebe')}
                >
                  <option value="">Selecione</option>
                  <option value="Normal">Normal</option>
                  <option value="Azulada">Azulada</option>
                  <option value="Amarelada">Amarelada</option>
                  <option value="Outro">Outro</option>
                </select>
              </label>
              <label>
                Outra Cor:
                <input
                  type="text"
                  name="outraCor"
                  value={formData.situacaoPassada.corBebe.outraCor}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'corBebe')}
                />
              </label>
              <label>
                Anóxia:
                <input
                  type="checkbox"
                  name="anoxia"
                  checked={formData.situacaoPassada.corBebe.anoxia}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'corBebe')}
                />
              </label>
              <label>
                Apgar:
                <input
                  type="number"
                  name="apgar"
                  value={formData.situacaoPassada.corBebe.apgar}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'corBebe')}
                  min="0"
                  max="10"
                />
              </label>
              <h4>Alimentação</h4>
              <label>
                Sucção:
                <select
                  name="sucao"
                  value={formData.situacaoPassada.alimentacao.succao}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao')}
                >
                  <option value="">Selecione</option>
                  <option value="Boa">Boa</option>
                  <option value="Engolia bem">Engolia bem</option>
                  <option value="Dificuldade">Dificuldade</option>
                </select>
              </label>
              <label>
                Inapetência:
                <input
                  type="checkbox"
                  name="inapetencia"
                  checked={formData.situacaoPassada.alimentacao.problemas.inapetencia}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Rejeição:
                <input
                  type="checkbox"
                  name="rejeicao"
                  checked={formData.situacaoPassada.alimentacao.problemas.rejeicao}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Exagero:
                <input
                  type="checkbox"
                  name="exagero"
                  checked={formData.situacaoPassada.alimentacao.problemas.exagero}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Vômitos:
                <input
                  type="checkbox"
                  name="vomitos"
                  checked={formData.situacaoPassada.alimentacao.problemas.vomitos}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Diarreia:
                <input
                  type="checkbox"
                  name="diarreia"
                  checked={formData.situacaoPassada.alimentacao.problemas.diarreia}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Prisão de Ventre:
                <input
                  type="checkbox"
                  name="prisaoVentre"
                  checked={formData.situacaoPassada.alimentacao.problemas.prisaoVentre}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao', 'problemas')}
                />
              </label>
              <label>
                Mamou no Peito Até:
                <input
                  type="text"
                  name="mamouPeitoAte"
                  value={formData.situacaoPassada.alimentacao.mamouPeitoAte}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao')}
                />
              </label>
              <label>
                Outros (Alimentação):
                <input
                  type="text"
                  name="outros"
                  value={formData.situacaoPassada.alimentacao.outros}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'alimentacao')}
                />
              </label>
              <h4>Sono</h4>
              <label>
                Dorme Bem:
                <input
                  type="checkbox"
                  name="dormeBem"
                  checked={formData.situacaoPassada.sono.dormeBem}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Acorda à Noite:
                <input
                  type="checkbox"
                  name="acordaNoite"
                  checked={formData.situacaoPassada.sono.acordaNoite}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Mexe Demais:
                <input
                  type="checkbox"
                  name="mexeDemais"
                  checked={formData.situacaoPassada.sono.mexeDemais}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Fala ou Grita Dormindo:
                <input
                  type="checkbox"
                  name="falaGritaDormindo"
                  checked={formData.situacaoPassada.sono.falaGritaDormindo}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Dorme na Cama dos Pais:
                <input
                  type="checkbox"
                  name="camaPais"
                  checked={formData.situacaoPassada.sono.camaPais}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Range os Dentes:
                <input
                  type="checkbox"
                  name="rangeDentes"
                  checked={formData.situacaoPassada.sono.rangeDentes}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Dorme Com:
                <select
                  name="dormeCom"
                  value={formData.situacaoPassada.sono.dormeCom}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                >
                  <option value="">Selecione</option>
                  <option value="Pais">Pais</option>
                  <option value="Irmãos">Irmãos</option>
                  <option value="Sozinho">Sozinho</option>
                </select>
              </label>
              <label>
                Sonâmbulo:
                <input
                  type="checkbox"
                  name="sonambulo"
                  checked={formData.situacaoPassada.sono.sonambulo}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Terror Noturno:
                <input
                  type="checkbox"
                  name="terrorNoturno"
                  checked={formData.situacaoPassada.sono.terrorNoturno}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
              <label>
                Outros (Sono):
                <input
                  type="text"
                  name="outros"
                  value={formData.situacaoPassada.sono.outros}
                  onChange={(e) => handleChange(e, 'situacaoPassada', 'sono')}
                />
              </label>
            </>
          )}
        </div>
        <div className={`form-section ${collapsedSections.desenvolvimentoFisicoPsicomotor ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('desenvolvimentoFisicoPsicomotor')}>
            4. Desenvolvimento Físico e Psicomotor
          </h3>
          {!collapsedSections.desenvolvimentoFisicoPsicomotor && (
            <>
              <label>
                Babou Até:
                <input
                  type="text"
                  name="babouAte"
                  value={formData.desenvolvimentoFisicoPsicomotor.babouAte}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Fixou a Cabeça:
                <input
                  type="text"
                  name="fixouCabeca"
                  value={formData.desenvolvimentoFisicoPsicomotor.fixouCabeca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Sentou:
                <input
                  type="text"
                  name="sentou"
                  value={formData.desenvolvimentoFisicoPsicomotor.sentou}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Ficou em Pé:
                <input
                  type="text"
                  name="ficouPe"
                  value={formData.desenvolvimentoFisicoPsicomotor.ficouPe}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Engatinhou:
                <input
                  type="text"
                  name="engatinhou"
                  value={formData.desenvolvimentoFisicoPsicomotor.engatinhou}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Andou:
                <input
                  type="text"
                  name="andou"
                  value={formData.desenvolvimentoFisicoPsicomotor.andou}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <label>
                Caía com Frequência:
                <select
                  name="caiaFrequencia"
                  value={formData.desenvolvimentoFisicoPsicomotor.caiaFrequencia}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                >
                  <option value="">Selecione</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </label>
              <label>
                Mão Inicial:
                <select
                  name="maoInicial"
                  value={formData.desenvolvimentoFisicoPsicomotor.maoInicial}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                >
                  <option value="">Selecione</option>
                  <option value="Direita">Direita</option>
                  <option value="Esquerda">Esquerda</option>
                </select>
              </label>
              <label>
                Mão Atual:
                <select
                  name="maoAtual"
                  value={formData.desenvolvimentoFisicoPsicomotor.maoAtual}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                >
                  <option value="">Selecione</option>
                  <option value="Direita">Direita</option>
                  <option value="Esquerda">Esquerda</option>
                </select>
              </label>
              <h4>Controle Esfinctériano</h4>
              <label>
                Vesical Diurno:
                <input
                  type="text"
                  name="vesicalDiurno"
                  value={formData.desenvolvimentoFisicoPsicomotor.controleEsfincteriano.vesicalDiurno}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'controleEsfincteriano')}
                />
              </label>
              <label>
                Vesical Noturno:
                <input
                  type="text"
                  name="vesicalNoturno"
                  value={formData.desenvolvimentoFisicoPsicomotor.controleEsfincteriano.vesicalNoturno}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'controleEsfincteriano')}
                />
              </label>
              <label>
                Anal:
                <input
                  type="text"
                  name="anal"
                  value={formData.desenvolvimentoFisicoPsicomotor.controleEsfincteriano.anal}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'controleEsfincteriano')}
                />
              </label>
              <label>
                Processo:
                <input
                  type="text"
                  name="processo"
                  value={formData.desenvolvimentoFisicoPsicomotor.controleEsfincteriano.processo}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'controleEsfincteriano')}
                />
              </label>
              <h4>Desenvolvimento da Linguagem</h4>
              <label>
                Falou:
                <input
                  type="text"
                  name="falou"
                  value={formData.desenvolvimentoFisicoPsicomotor.desenvolvimentoLinguagem.falou}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'desenvolvimentoLinguagem')}
                />
              </label>
              <label>
                Primeira Palavra:
                <input
                  type="text"
                  name="primeiraPalavra"
                  value={formData.desenvolvimentoFisicoPsicomotor.desenvolvimentoLinguagem.primeiraPalavra}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'desenvolvimentoLinguagem')}
                />
              </label>
              <label>
                Dificuldade na Fala:
                <select
                  name="dificuldadeFala"
                  value={formData.desenvolvimentoFisicoPsicomotor.desenvolvimentoLinguagem.dificuldadeFala}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'desenvolvimentoLinguagem')}
                >
                  <option value="">Selecione</option>
                  <option value="Sim">Sim</option>
                  <option value="Não">Não</option>
                </select>
              </label>
              <label>
                Descrição da Dificuldade na Fala:
                <input
                  type="text"
                  name="dificuldadeFalaDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.desenvolvimentoLinguagem.dificuldadeFalaDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'desenvolvimentoLinguagem')}
                />
              </label>
              <label>
                Início da Dentição:
                <input
                  type="text"
                  name="inicioDenticao"
                  value={formData.desenvolvimentoFisicoPsicomotor.inicioDenticao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor')}
                />
              </label>
              <h4>Tiques e Manipulações</h4>
              <label>
                Chupa Bico:
                <select
                  name="chupaBico"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.chupaBico}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Chupa Bico):
                <input
                  type="text"
                  name="chupaBicoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.chupaBicoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Chupa Dedo:
                <select
                  name="chupaDedo"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.chupaDedo}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Chupa Dedo):
                <input
                  type="text"
                  name="chupaDedoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.chupaDedoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Roi Unhas:
                <select
                  name="roiUnhas"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.roiUnhas}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Roi Unhas):
                <input
                  type="text"
                  name="roiUnhasEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.roiUnhasEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Arranca Cabelos:
                <select
                  name="arrancaCabelos"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.arrancaCabelos}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Arranca Cabelos):
                <input
                  type="text"
                  name="arrancaCabelosEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.arrancaCabelosEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Puxa Orelhas:
                <select
                  name="puxaOrelhas"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.puxaOrelhas}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Puxa Orelhas):
                <input
                  type="text"
                  name="puxaOrelhasEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.puxaOrelhasEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Morde Lábios:
                <select
                  name="mordeLabios"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.mordeLabios}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Morde Lábios):
                <input
                  type="text"
                  name="mordeLabiosEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.mordeLabiosEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <label>
                Pisca Olhos:
                <select
                  name="piscaOlhos"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.piscaOlhos}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Pisca Olhos):
                <input
                  type="text"
                  name="piscaOlhosEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.tiquesManipulacoes.piscaOlhosEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'tiquesManipulacoes')}
                />
              </label>
              <h4>Sexualidade</h4>
              <label>
                Curiosidade:
                <select
                  name="curiosidade"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.curiosidade}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Curiosidade):
                <input
                  type="text"
                  name="curiosidadeEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.curiosidadeEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                />
              </label>
              <label>
                Orientação Adequada:
                <select
                  name="orientacaoAdequada"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.orientacaoAdequada}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Orientação):
                <input
                  type="text"
                  name="orientacaoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.orientacaoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                />
              </label>
              <label>
                Masturbação:
                <select
                  name="masturbacao"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.masturbacao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Masturbação):
                <input
                  type="text"
                  name="masturbacaoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.masturbacaoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                />
              </label>
              <label>
                Outros (Sexualidade):
                <input
                  type="text"
                  name="outros"
                  value={formData.desenvolvimentoFisicoPsicomotor.sexualidade.outros}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'sexualidade')}
                />
              </label>
              <h4>Escolaridade</h4>
              <label>
                Gosta de Estudar:
                <select
                  name="gostaEstudar"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.gostaEstudar}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Gosta de Estudar):
                <input
                  type="text"
                  name="gostaEstudarDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.gostaEstudarDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Recebe Ajuda:
                <select
                  name="recebeAjuda"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.recebeAjuda}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Recebe Ajuda):
                <input
                  type="text"
                  name="recebeAjudaDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.recebeAjudaDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Falha Pedagógica:
                <select
                  name="falhaPedagogica"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.falhaPedagogica}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Falha Pedagógica):
                <input
                  type="text"
                  name="falhaPedagogicaDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.falhaPedagogicaDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Dificuldades:
                <select
                  name="dificuldades"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.dificuldades}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Dificuldades):
                <input
                  type="text"
                  name="dificuldadesDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.dificuldadesDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Leitura:
                <select
                  name="leitura"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.leitura}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Leitura):
                <input
                  type="text"
                  name="leituraDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.leituraDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Escrita:
                <select
                  name="escrita"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.escrita}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Escrita):
                <input
                  type="text"
                  name="escritaDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.escritaDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Cálculos:
                <select
                  name="calculos"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.calculos}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Cálculos):
                <input
                  type="text"
                  name="calculosDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.calculosDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Repetiu Ano:
                <select
                  name="repetiuAno"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.repetiuAno}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Repetiu Ano):
                <input
                  type="text"
                  name="repetiuAnoDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.repetiuAnoDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Gosta da Escola:
                <select
                  name="gostaEscola"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.gostaEscola}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Descrição (Gosta da Escola):
                <input
                  type="text"
                  name="gostaEscolaDescricao"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.gostaEscolaDescricao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Relacionamento com Colegas:
                <input
                  type="text"
                  name="relacionamentoColegas"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.relacionamentoColegas}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Relacionamento com Professores:
                <input
                  type="text"
                  name="relacionamentoProfessores"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.relacionamentoProfessores}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <label>
                Outros (Escolaridade):
                <input
                  type="text"
                  name="outros"
                  value={formData.desenvolvimentoFisicoPsicomotor.escolaridade.outros}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'escolaridade')}
                />
              </label>
              <h4>Saúde e Doença</h4>
              <label>
                Meningite:
                <select
                  name="meningite"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.meningite}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Meningite):
                <input
                  type="text"
                  name="meningiteEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.meningiteEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Encefalite:
                <select
                  name="encefalite"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.encefalite}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Encefalite):
                <input
                  type="text"
                  name="encefaliteEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.encefaliteEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Lesão Cerebral:
                <select
                  name="lesaoCerebral"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.lesaoCerebral}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Lesão Cerebral):
                <input
                  type="text"
                  name="lesaoCerebralEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.lesaoCerebralEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Dor de Ouvido:
                <select
                  name="dorOuvido"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dorOuvido}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Dor de Ouvido):
                <input
                  type="text"
                  name="dorOuvidoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dorOuvidoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Dor de Garganta:
                <select
                  name="dorGarganta"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dorGarganta}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Dor de Garganta):
                <input
                  type="text"
                  name="dorGargantaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dorGargantaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Hospitalização:
                <select
                  name="hospitalizacao"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.hospitalizacao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Hospitalização):
                <input
                  type="text"
                  name="hospitalizacaoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.hospitalizacaoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Febres Altas:
                <select
                  name="febresAltas"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.febresAltas}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Febres Altas):
                <input
                  type="text"
                  name="febresAltasEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.febresAltasEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
                            <label>
                Convulsão:
                <select
                  name="convulsao"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.convulsao}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Convulsão):
                <input
                  type="text"
                  name="convulsaoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.convulsaoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Desmaios:
                <select
                  name="desmaios"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.desmaios}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Desmaios):
                <input
                  type="text"
                  name="desmaiosEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.desmaiosEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Fraturas:
                <select
                  name="fraturas"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.fraturas}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Fraturas):
                <input
                  type="text"
                  name="fraturasEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.fraturasEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Malária:
                <select
                  name="malaria"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.malaria}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Malária):
                <input
                  type="text"
                  name="malariaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.malariaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Dengue:
                <select
                  name="dengue"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dengue}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Dengue):
                <input
                  type="text"
                  name="dengueEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.dengueEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <label>
                Outros (Saúde e Doença):
                <input
                  type="text"
                  name="outros"
                  value={formData.desenvolvimentoFisicoPsicomotor.saudeDoenca.outros}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'saudeDoenca')}
                />
              </label>
              <h4>Doenças Infantis</h4>
              <label>
                Caxumba:
                <select
                  name="caxumba"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.caxumba}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Caxumba):
                <input
                  type="text"
                  name="caxumbaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.caxumbaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Catapora:
                <select
                  name="catapora"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.catapora}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Catapora):
                <input
                  type="text"
                  name="cataporaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.cataporaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Sarampo:
                <select
                  name="sarampo"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.sarampo}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Sarampo):
                <input
                  type="text"
                  name="sarampoEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.sarampoEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Rubéola:
                <select
                  name="rubeola"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.rubeola}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Rubéola):
                <input
                  type="text"
                  name="rubeolaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.rubeolaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Coqueluche:
                <select
                  name="coqueluche"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.coqueluche}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Coqueluche):
                <input
                  type="text"
                  name="coquelucheEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.coquelucheEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Asma:
                <select
                  name="asma"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.asma}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Época (Asma):
                <input
                  type="text"
                  name="asmaEpoca"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.asmaEpoca}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Outras Doenças Infantis:
                <input
                  type="text"
                  name="outras"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.outras}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
              <label>
                Especificações (Doenças Infantis):
                <textarea
                  name="especificacoes"
                  value={formData.desenvolvimentoFisicoPsicomotor.doencasInfantis.especificacoes}
                  onChange={(e) => handleChange(e, 'desenvolvimentoFisicoPsicomotor', 'doencasInfantis')}
                />
              </label>
            </>
          )}
        </div>
        <div className={`form-section ${collapsedSections.situacaoFamiliar ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('situacaoFamiliar')}>
            5. Situação Familiar
          </h3>
          {!collapsedSections.situacaoFamiliar && (
            <>
              <label>
                Pais Casados:
                <select
                  name="paisCasados"
                  value={formData.situacaoFamiliar.paisCasados}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pais Casados):
                <input
                  type="text"
                  name="paisCasadosTempo"
                  value={formData.situacaoFamiliar.paisCasadosTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pais Vivem Juntos:
                <select
                  name="paisVivemJuntos"
                  value={formData.situacaoFamiliar.paisVivemJuntos}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pais Vivem Juntos):
                <input
                  type="text"
                  name="paisVivemJuntosTempo"
                  value={formData.situacaoFamiliar.paisVivemJuntosTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pais Separados sem Companheiro:
                <select
                  name="paisSeparadosSemCompanheiro"
                  value={formData.situacaoFamiliar.paisSeparadosSemCompanheiro}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pais Separados sem Companheiro):
                <input
                  type="text"
                  name="paisSeparadosSemCompanheiroTempo"
                  value={formData.situacaoFamiliar.paisSeparadosSemCompanheiroTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mãe com Companheiro:
                <select
                  name="maeCompanheiro"
                  value={formData.situacaoFamiliar.maeCompanheiro}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mãe com Companheiro):
                <input
                  type="text"
                  name="maeCompanheiroTempo"
                  value={formData.situacaoFamiliar.maeCompanheiroTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pai com Companheira:
                <select
                  name="paiCompanheira"
                  value={formData.situacaoFamiliar.paiCompanheira}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pai com Companheira):
                <input
                  type="text"
                  name="paiCompanheiraTempo"
                  value={formData.situacaoFamiliar.paiCompanheiraTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mãe Viúva:
                <select
                  name="maeViuva"
                  value={formData.situacaoFamiliar.maeViuva}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mãe Viúva):
                <input
                  type="text"
                  name="maeViuvaTempo"
                  value={formData.situacaoFamiliar.maeViuvaTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pai Viúvo:
                <select
                  name="paiViuvo"
                  value={formData.situacaoFamiliar.paiViuvo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pai Viúvo):
                <input
                  type="text"
                  name="paiViuvoTempo"
                  value={formData.situacaoFamiliar.paiViuvoTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mãe Solteira:
                <select
                  name="maeSolteira"
                  value={formData.situacaoFamiliar.maeSolteira}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mãe Solteira):
                <input
                  type="text"
                  name="maeSolteiraTempo"
                  value={formData.situacaoFamiliar.maeSolteiraTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pai Solteiro:
                <select
                  name="paiSolteiro"
                  value={formData.situacaoFamiliar.paiSolteiro}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pai Solteiro):
                <input
                  type="text"
                  name="paiSolteiroTempo"
                  value={formData.situacaoFamiliar.paiSolteiroTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Pais Adotivos:
                <select
                  name="paisAdotivos"
                  value={formData.situacaoFamiliar.paisAdotivos}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Pais Adotivos):
                <input
                  type="text"
                  name="paisAdotivosTempo"
                  value={formData.situacaoFamiliar.paisAdotivosTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Sem Pais:
                <select
                  name="semPais"
                  value={formData.situacaoFamiliar.semPais}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Sem Pais):
                <input
                  type="text"
                  name="semPaisTempo"
                  value={formData.situacaoFamiliar.semPaisTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Institucionalizado:
                <select
                  name="institucionalizado"
                  value={formData.situacaoFamiliar.institucionalizado}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Institucionalizado):
                <input
                  type="text"
                  name="institucionalizadoTempo"
                  value={formData.situacaoFamiliar.institucionalizadoTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mora com Pais:
                <select
                  name="moraComPais"
                  value={formData.situacaoFamiliar.moraComPais}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mora com Pais):
                <input
                  type="text"
                  name="moraComPaisTempo"
                  value={formData.situacaoFamiliar.moraComPaisTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mora em Casa Própria:
                <select
                  name="moraCasaPropria"
                  value={formData.situacaoFamiliar.moraCasaPropria}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mora em Casa Própria):
                <input
                  type="text"
                  name="moraCasaPropriaTempo"
                  value={formData.situacaoFamiliar.moraCasaPropriaTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mora em Casa Alugada:
                <select
                  name="moraCasaAlugada"
                  value={formData.situacaoFamiliar.moraCasaAlugada}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mora em Casa Alugada):
                <input
                  type="text"
                  name="moraCasaAlugadaTempo"
                  value={formData.situacaoFamiliar.moraCasaAlugadaTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mora em Peças:
                <select
                  name="moraEmPecas"
                  value={formData.situacaoFamiliar.moraEmPecas}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mora em Peças):
                <input
                  type="text"
                  name="moraEmPecasTempo"
                  value={formData.situacaoFamiliar.moraEmPecasTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Mora com Parentes:
                <select
                  name="moraComParentes"
                  value={formData.situacaoFamiliar.moraComParentes}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                >
                  <option value="Não">Não</option>
                  <option value="Sim">Sim</option>
                </select>
              </label>
              <label>
                Tempo (Mora com Parentes):
                <input
                  type="text"
                  name="moraComParentesTempo"
                  value={formData.situacaoFamiliar.moraComParentesTempo}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
              <label>
                Outros (Situação Familiar):
                <textarea
                  name="outros"
                  value={formData.situacaoFamiliar.outros}
                  onChange={(e) => handleChange(e, 'situacaoFamiliar')}
                />
              </label>
            </>
          )}
        </div>
        <div className={`form-section ${collapsedSections.exameFuncoesEgo ? 'collapsed' : ''}`}>
          <h3 onClick={() => toggleSection('exameFuncoesEgo')}>
            6. Exame das Funções do Ego
          </h3>
          {!collapsedSections.exameFuncoesEgo && (
            <>
              <label>
                Consciência:
                <textarea
                  name="consciencia"
                  value={formData.exameFuncoesEgo.consciencia}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Pensamento:
                <textarea
                  name="pensamento"
                  value={formData.exameFuncoesEgo.pensamento}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Comportamento:
                <textarea
                  name="comportamento"
                  value={formData.exameFuncoesEgo.comportamento}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Atenção:
                <textarea
                  name="atencao"
                  value={formData.exameFuncoesEgo.atencao}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Senso-Percepção:
                <textarea
                  name="sensoPercepcao"
                  value={formData.exameFuncoesEgo.sensoPercepcao}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Orientação:
                <textarea
                  name="orientacao"
                  value={formData.exameFuncoesEgo.orientacao}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Juízo Crítico:
                <textarea
                  name="juizoCritico"
                  value={formData.exameFuncoesEgo.juizoCritico}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Inteligência:
                <textarea
                  name="inteligencia"
                  value={formData.exameFuncoesEgo.inteligencia}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Memória:
                <textarea
                  name="memoria"
                  value={formData.exameFuncoesEgo.memoria}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Vivências de Tempo e Espaço:
                <textarea
                  name="vivenciasTempoEspaco"
                  value={formData.exameFuncoesEgo.vivenciasTempoEspaco}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Afeto:
                <textarea
                  name="afeto"
                  value={formData.exameFuncoesEgo.afeto}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Linguagem:
                <textarea
                  name="linguagem"
                  value={formData.exameFuncoesEgo.linguagem}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
              <label>
                Esquema Corporal:
                <textarea
                  name="esquemaCorporal"
                  value={formData.exameFuncoesEgo.esquemaCorporal}
                  onChange={(e) => handleChange(e, 'exameFuncoesEgo')}
                />
              </label>
            </>
          )}
        </div>
        <div className="form-section">
          <h3>7. Hipóteses Diagnósticas</h3>
          <label>
            Hipóteses Diagnósticas:
            <textarea
              name="hipotesesDiagnosticas"
              value={formData.hipotesesDiagnosticas}
              onChange={(e) => handleChange(e)}
            />
          </label>
        </div>
        <div className="form-section">
          <h3>8. Exames Subsidiários</h3>
          <label>
            Exames Subsidiários:
            <textarea
              name="examesSubsidiarios"
              value={formData.examesSubsidiarios}
              onChange={(e) => handleChange(e)}
            />
          </label>
        </div>
        <div className="form-section">
          <h3>9. Diagnóstico</h3>
          <label>
            Diagnóstico:
            <textarea
              name="diagnostico"
              value={formData.diagnostico}
              onChange={(e) => handleChange(e)}
            />
          </label>
        </div>
        <div className="form-section">
          <h3>10. Objetivos do Atendimento</h3>
          <label>
            Objetivos do Atendimento:
            <textarea
              name="objetivosAtendimento"
              value={formData.objetivosAtendimento}
              onChange={(e) => handleChange(e)}
            />
          </label>
        </div>
        <div className="form-buttons">
          <button type="submit" disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar'}
          </button>
          <button type="button" onClick={handleReset} disabled={loading}>
            Limpar
          </button>
        </div>
      </form>
    </div>
  );
};

export default AnamneseInfantilForm;