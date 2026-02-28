const mongoose = require('mongoose');

const anamneseInfantilSchema = new mongoose.Schema({
  data: { type: Date },
  dadosIdentificacao: {
    nome: { type: String },
    sexo: { 
      type: String, 
      enum: ['Masculino', 'Feminino', ''],
      default: ''
    },
    cor: { type: String },
    religiao: { type: String },
    idade: { type: Number },
    dataNascimento: { type: String },
    escolaridade: { type: String },
    escola: { type: String },
    endereco: { type: String },
    bairro: { type: String },
    cidade: { type: String },
    estado: { type: String },
    telefone: { type: String },
    encaminhadoPor: { type: String },
    triagemRealizadaPor: { type: String },
    anamneseRealizadaPor: { type: String },
  },
  dadosFamiliares: {
    nomeMae: { type: String },
    idadeMae: { type: Number },
    escolaridadeMae: { type: String },
    profissaoMae: { type: String },
    localTrabalhoMae: { type: String },
    enderecoProfissionalMae: { type: String },
    telefoneMae: { type: String },
    nomePai: { type: String },
    idadePai: { type: Number },
    escolaridadePai: { type: String },
    profissaoPai: { type: String },
    localTrabalhoPai: { type: String },
    enderecoProfissionalPai: { type: String },
    telefonePai: { type: String },
    resideCom: { 
      type: String, 
      enum: ['Pais', 'Pai', 'Mae', 'Parentes', 'Outros', ''],
      default: ''
    },
    resideComOutros: { type: String },
  },
  genetograma: { type: String },
  motivoConsulta: { type: String },
  situacaoPassada: {
    concepcao: {
      desejada: { 
        type: String, 
        enum: ['Sim', 'Não', ''],
        default: ''
      },
      sexoDesejado: { 
        type: String, 
        enum: ['Sim', 'Não', ''],
        default: ''
      },
      outros: { type: String },
    },
    caracteristicasGravidez: {
      doenca: { type: Boolean, default: false },
      acidente: { type: Boolean, default: false },
      hemorragias: { type: Boolean, default: false },
      convulsao: { type: Boolean, default: false },
      rubeola: { type: Boolean, default: false },
      medicacao: { type: Boolean, default: false },
      cirurgia: { type: Boolean, default: false },
      raioX: { type: Boolean, default: false },
      outra: { type: String },
    },
    parto: {
      local: { 
        type: String, 
        enum: ['Em casa', 'Hospital', 'Outro', ''],
        default: ''
      },
      outroLocal: { type: String },
      tipo: { 
        type: String, 
        enum: ['Prematuro', 'A Termo', 'Rápido', 'Demorado', 'Induzido', 'Cesárea', 'Fórceps', 'Outro', ''],
        default: ''
      },
      outroTipo: { type: String },
    },
    corBebe: {
      cor: { 
        type: String, 
        enum: ['Normal', 'Azulada', 'Amarelada', 'Outro', ''],
        default: ''
      },
      outraCor: { type: String },
      anoxia: { type: Boolean, default: false },
      apgar: { type: Number, min: 0, max: 10 },
    },
    alimentacao: {
      succao: { 
        type: String, 
        enum: ['Boa', 'Engolia bem', 'Dificuldade', ''],
        default: ''
      },
      problemas: {
        inapetencia: { type: Boolean, default: false },
        rejeicao: { type: Boolean, default: false },
        exagero: { type: Boolean, default: false },
        vomitos: { type: Boolean, default: false },
        diarreia: { type: Boolean, default: false },
        prisaoVentre: { type: Boolean, default: false },
      },
      mamouPeitoAte: { type: String },
      outros: { type: String },
    },
    sono: {
      dormeBem: { type: Boolean, default: false },
      acordaNoite: { type: Boolean, default: false },
      mexeDemais: { type: Boolean, default: false },
      falaGritaDormindo: { type: Boolean, default: false },
      camaPais: { type: Boolean, default: false },
      rangeDentes: { type: Boolean, default: false },
      dormeCom: { 
        type: String, 
        enum: ['Pais', 'Irmãos', 'Sozinho', ''],
        default: ''
      },
      sonambulo: { type: Boolean, default: false },
      terrorNoturno: { type: Boolean, default: false },
      outros: { type: String },
    },
  },
  desenvolvimentoFisicoPsicomotor: {
    babouAte: { type: String },
    fixouCabeca: { type: String },
    sentou: { type: String },
    ficouPe: { type: String },
    engatinhou: { type: String },
    andou: { type: String },
    caiaFrequencia: { 
      type: String, 
      enum: ['Sim', 'Não', ''],
      default: ''
    },
    maoInicial: { 
      type: String, 
      enum: ['Direita', 'Esquerda', ''],
      default: ''
    },
    maoAtual: { 
      type: String, 
      enum: ['Direita', 'Esquerda', ''],
      default: ''
    },
    controleEsfincteriano: {
      vesicalDiurno: { type: String },
      vesicalNoturno: { type: String },
      anal: { type: String },
      processo: { type: String },
    },
    desenvolvimentoLinguagem: {
      falou: { type: String },
      primeiraPalavra: { type: String },
      dificuldadeFala: { 
        type: String, 
        enum: ['Sim', 'Não', ''],
        default: ''
      },
      dificuldadeFalaDescricao: { type: String },
    },
    inicioDenticao: { type: String },
    tiquesManipulacoes: {
      chupaBico: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      chupaBicoEpoca: { type: String },
      chupaDedo: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      chupaDedoEpoca: { type: String },
      roiUnhas: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      roiUnhasEpoca: { type: String },
      arrancaCabelos: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      arrancaCabelosEpoca: { type: String },
      puxaOrelhas: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      puxaOrelhasEpoca: { type: String },
      mordeLabios: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      mordeLabiosEpoca: { type: String },
      piscaOlhos: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      piscaOlhosEpoca: { type: String },
    },
    sexualidade: {
      curiosidade: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      curiosidadeEpoca: { type: String },
      orientacaoAdequada: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      orientacaoEpoca: { type: String },
      masturbacao: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      masturbacaoEpoca: { type: String },
      outros: { type: String },
    },
    escolaridade: {
      gostaEstudar: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      gostaEstudarDescricao: { type: String },
      recebeAjuda: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      recebeAjudaDescricao: { type: String },
      falhaPedagogica: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      falhaPedagogicaDescricao: { type: String },
      dificuldades: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      dificuldadesDescricao: { type: String },
      leitura: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      leituraDescricao: { type: String },
      escrita: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      escritaDescricao: { type: String },
      calculos: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      calculosDescricao: { type: String },
      repetiuAno: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      repetiuAnoDescricao: { type: String },
      gostaEscola: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      gostaEscolaDescricao: { type: String },
      relacionamentoColegas: { type: String },
      relacionamentoProfessores: { type: String },
      outros: { type: String },
    },
    saudeDoenca: {
      meningite: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      meningiteEpoca: { type: String },
      encefalite: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      encefaliteEpoca: { type: String },
      lesaoCerebral: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      lesaoCerebralEpoca: { type: String },
      dorOuvido: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      dorOuvidoEpoca: { type: String },
      dorGarganta: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      dorGargantaEpoca: { type: String },
      hospitalizacao: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      hospitalizacaoEpoca: { type: String },
      febresAltas: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      febresAltasEpoca: { type: String },
      convulsao: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      convulsaoEpoca: { type: String },
      desmaios: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      desmaiosEpoca: { type: String },
      fraturas: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      fraturasEpoca: { type: String },
      malaria: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      malariaEpoca: { type: String },
      dengue: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      dengueEpoca: { type: String },
      outros: { type: String },
    },
    doencasInfantis: {
      caxumba: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      caxumbaEpoca: { type: String },
      catapora: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      cataporaEpoca: { type: String },
      sarampo: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      sarampoEpoca: { type: String },
      rubeola: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      rubeolaEpoca: { type: String },
      coqueluche: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      coquelucheEpoca: { type: String },
      asma: { type: String, enum: ['Sim', 'Não', ''], default: '' },
      asmaEpoca: { type: String },
      outras: { type: String },
      especificacoes: { type: String },
    },
  },
  situacaoFamiliar: {
    paisCasados: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paisCasadosTempo: { type: String },
    paisVivemJuntos: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paisVivemJuntosTempo: { type: String },
    paisSeparadosSemCompanheiro: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paisSeparadosSemCompanheiroTempo: { type: String },
    maeCompanheiro: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    maeCompanheiroTempo: { type: String },
    paiCompanheira: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paiCompanheiraTempo: { type: String },
    maeViuva: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    maeViuvaTempo: { type: String },
    paiViuvo: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paiViuvoTempo: { type: String },
    maeSolteira: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    maeSolteiraTempo: { type: String },
    paiSolteiro: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paiSolteiroTempo: { type: String },
    paisAdotivos: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    paisAdotivosTempo: { type: String },
    semPais: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    semPaisTempo: { type: String },
    institucionalizado: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    institucionalizadoTempo: { type: String },
    moraComPais: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    moraComPaisTempo: { type: String },
    moraCasaPropria: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    moraCasaPropriaTempo: { type: String },
    moraCasaAlugada: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    moraCasaAlugadaTempo: { type: String },
    moraEmPecas: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    moraEmPecasTempo: { type: String },
    moraComParentes: { type: String, enum: ['Sim', 'Não', ''], default: '' },
    moraComParentesTempo: { type: String },
    outros: { type: String },
  },
  exameFuncoesEgo: {
    consciencia: { type: String },
    pensamento: { type: String },
    comportamento: { type: String },
    atencao: { type: String },
    sensoPercepcao: { type: String },
    orientacao: { type: String },
    juizoCritico: { type: String },
    inteligencia: { type: String },
    memoria: { type: String },
    vivenciasTempoEspaco: { type: String },
    afeto: { type: String },
    linguagem: { type: String },
    esquemaCorporal: { type: String },
  },
  hipotesesDiagnosticas: { type: String },
  examesSubsidiarios: { type: String },
  diagnostico: { type: String },
  objetivosAtendimento: { type: String },
});


const anamneseAdultoSchema = new mongoose.Schema({
  data: { type: Date }, // Removido required
  dadosIdentificacao: {
    nome: { type: String }, // Removido required
    sexo: { type: String, enum: ['Masculino', 'Feminino'] }, // Removido required
    idade: { type: Number }, // Removido required
    dataNascimento: { type: String }, // Removido required
    estadoCivil: { type: String },
    filhos: { type: String, enum: ['Sim', 'Não'], default: 'Não' },
    quantidadeFilhos: { type: Number },
    profissao: { type: String },
    ocupacaoAtual: { type: String },
    escolaridade: { type: String },
    religiao: { type: String },
    endereco: { type: String },
    bairro: { type: String },
    cidade: { type: String },
    estado: { type: String },
    telefone: { type: String },
  },
  psicoterapiaAnterior: {
    submetido: { type: String, enum: ['Sim', 'Não'], default: 'Não' },
    tempoAtras: { type: String },
    duracaoTratamento: { type: String },
  },
  historiaDoencaAtual: { type: String }, // Removido required
  dadosPessoais: {
    genetograma: { type: String },
    infancia: { type: String },
    escolaridade: { type: String },
    vidaSexual: { type: String },
    vidaSocialRelacionamentos: { type: String },
    habitos: { type: String },
    vidaProfissional: { type: String },
    familiaNuclear: { type: String },
  },
  saudeFisica: { type: String },
  antecedentesFamiliares: { type: String },
  examePsicologico: { type: String },
  impressaoDiagnostica: { type: String },
  planoTerapeutico: { type: String },
});

const sessaoSchema = new mongoose.Schema({
  numero: { type: Number, required: true },
  diaSemana: { type: String, required: true },
  data: { type: Date, required: true },
  comparecimento: { type: String, enum: ['Sim', 'Não'], required: true },
});

const fichaSinteseSchema = new mongoose.Schema({
  dataTriagem: { type: Date, required: true },
  realizadaPor: { type: String, required: true },
  dadosProcesso: {
    totalSessoes: { type: Number, required: true },
    faltasPaciente: { type: Number, required: true },
    inicioAtendimento: { type: Date, required: true },
    terminoAtendimento: { type: Date },
    atendidoPor: { type: String, required: true },
    supervisor: { type: String },
  },
  queixaCliente: { type: String, required: true },
  sinteseTrabalho: { type: String, required: true },
  encaminharOutroServico: { type: String },
  continuarTratamento: { type: String, enum: ['Sim', 'Não'], required: true },
});

const evolucaoSchema = new mongoose.Schema({
  dataAtendimento: { type: Date, required: true },
  hora: { type: String, required: true },
  sessao: { type: Number, required: true },
  evolucao: { type: String, required: true },
  psicologo: { type: String, required: true },
});

const fichaPsicologicaSchema = new mongoose.Schema({
  paciente: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente', required: true },
  tipo: { type: String, enum: ['AnamneseInfantil', 'AnamneseAdulto', 'FichaSintese', 'Evolucao'], required: true },
  anamneseInfantil: anamneseInfantilSchema,
  anamneseAdulto: anamneseAdultoSchema,
  fichaSintese: fichaSinteseSchema,
  evolucao: evolucaoSchema,
  sessoes: [sessaoSchema],
  psicologa: { type: String, required: true },
  dataCriacao: { type: Date, default: Date.now },
}, {
  collection: 'FichasPsicologicas'
});

// Método para criação facilitada de fichas
fichaPsicologicaSchema.statics.criarFicha = async function({ pacienteId, tipo, psicologa, data, ...dados }) {
  if (!mongoose.Types.ObjectId.isValid(pacienteId)) {
    throw new Error('ID do paciente inválido');
  }

  const ficha = new this({
    paciente: pacienteId,
    tipo,
    psicologa,
    dataCriacao: data ? new Date(data) : new Date(),
    [tipo]: dados
  });

  return await ficha.save();
};

module.exports = mongoose.model('FichaPsicologica', fichaPsicologicaSchema);