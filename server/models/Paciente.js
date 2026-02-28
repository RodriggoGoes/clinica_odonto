const mongoose = require('mongoose');

// Schema para Odontograma (aninhado)
const odontogramaSchema = new mongoose.Schema({
  procedimentos: [
    {
      tipo: { type: String, enum: ['dente', 'arcada', 'outros', 'supranumerario'] },
      dente: { type: String }, // <-- ADICIONAR CAMPO DENTE SINGULAR
      dentes: [{ type: String }], // manter array para compatibilidade
      face: { type: String },
      procedimento: { type: String, required: true },
      nomeProcedimento: { type: String },
      status: { type: String, enum: ['nao-tratado', 'tratado'] },
      simbolo: { type: String },
      observacoes: { type: String },
      descricao: {
        type: String,
        required: function () {
          return this.procedimento === 'outros' || this.procedimento === 'Outros';
        },
      },
      data: { type: Date },
    },
  ],
  planoTratamento: [
    {
      tratamentoSugerido: { type: String },
      dente: { type: String },
      valor: { type: Number },
      quantidade: { type: Number },
      valorTotal: { type: Number },
      observacoes: { type: String },
    },
  ],
  possuiAparelho: { type: Boolean, default: false },
  possuiContencao: { type: Boolean, default: false },
  proteseSuperior: {
    total: { type: Boolean, default: false },
    parcial: { type: Boolean, default: false }
  },
  proteseInferior: {
    total: { type: Boolean, default: false },
    parcial: { type: Boolean, default: false }
  },
  supranumerarios: [{
    descricao: { type: String },
    status: { type: String, enum: ['nao-tratado', 'tratado'] }
  }]
});

// Schema para Atendimento (aninhado)
const atendimentoSchema = new mongoose.Schema({
  data: { type: Date, default: Date.now },
  lancamentosFinanceiros: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'LancamentoFinanceiro' 
  }],
  descricao: { type: String, required: true },
  odontograma: odontogramaSchema,
  profissional: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  dentista: { type: String },
  psicologa: { type: String },
  fichasPsicologicas: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'FichaPsicologica' // Referência para as fichas
  }],
  
}, { 
  toJSON: { virtuals: true },
  toObject: { virtuals: true } 
});

// Virtual para popular as fichas quando necessário
atendimentoSchema.virtual('fichasDetalhadas', {
  ref: 'FichaPsicologica',
  localField: 'fichasPsicologicas',
  foreignField: '_id'
});

// Schema principal para Paciente
const pacienteSchema = new mongoose.Schema({
  nome: { 
    type: String, 
    required: [true, 'Nome é obrigatório'], 
    trim: true 
  },
  cpf: { 
    type: String, 
    required: [true, 'CPF é obrigatório'], 
    unique: true, 
    trim: true, 
    match: [/^\d{11}$/, 'CPF deve ter 11 dígitos numéricos'],
    validate: {
      validator: function(v) {
        return v && v.length === 11;
      },
      message: 'CPF deve ter exatamente 11 dígitos'
    }
  },
  dataNascimento: { 
    type: Date, 
    required: [true, 'Data de nascimento é obrigatória'] 
  },
  endereco: { 
    type: String, 
    trim: true 
  },
  telefone: { 
    type: String, 
    trim: true,
    validate: {
      validator: function(v) {
        return !v || (v.length >= 10 && v.length <= 11);
      },
      message: 'Telefone deve ter 10 ou 11 dígitos'
    }
  },
  email: { 
    type: String, 
    trim: true, 
    lowercase: true, 
    match: [/^\S+@\S+\.\S+$/, 'Email inválido'] 
  },
  foto: { 
    type: String 
  },
  historico: [atendimentoSchema],
  fichasPsicologicas: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'FichaPsicologica' 
  }],
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Paciente', pacienteSchema);