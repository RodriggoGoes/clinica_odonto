const mongoose = require('mongoose');

const AgendamentoSchema = new mongoose.Schema({
  paciente: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Paciente', 
    required: [true, 'Paciente é obrigatório'] 
  },
  data: { 
    type: Date, 
    required: [true, 'Data é obrigatória'],
  },
  dentista: {
    type: String,
    required: function () {
      return !this.psicologa;
    },
  },
  psicologa: {
    type: String,
    required: function () {
      return !this.dentista;
    },
  },
  procedimento: { 
    type: String, 
    required: [true, 'Procedimento é obrigatório'],
    trim: true 
  },
  status: { 
    type: String, 
    enum: {
      values: ['agendado', 'concluído', 'cancelado', 'reagendado'],
      message: 'Status inválido'
    },
    default: 'agendado' 
  },
  observacoes: { 
    type: String,
    trim: true
  },
  historicoReagendamentos: [{
    dataOriginal: Date,
    dataReagendada: Date,
    motivo: String,
    reagendadoPor: String,
    dataReagendamento: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

// Índices para melhor performance
AgendamentoSchema.index({ data: 1, status: 1 });
AgendamentoSchema.index({ paciente: 1, data: 1 });
AgendamentoSchema.index({ dentista: 1, data: 1 });
AgendamentoSchema.index({ psicologa: 1, data: 1 });

// HOOK PRE-SAVE CORRIGIDO (sem next)
AgendamentoSchema.pre('save', async function() {
  // Só valida data futura se for um novo agendamento ou se a data foi alterada
  if ((this.isNew || this.isModified('data')) && this.status !== 'cancelado') {
    if (this.data < new Date()) {
      throw new Error('A data do agendamento deve ser futura');
    }
  }
});

// Hook para validação em updates
AgendamentoSchema.pre('findOneAndUpdate', async function() {
  const update = this.getUpdate();
  
  // Se estiver apenas atualizando o status (cancelamento), não valida data
  if (update.status && Object.keys(update).length === 1) {
    return;
  }
  
  // Se tiver alterando a data, valida
  if (update.data && update.data < new Date()) {
    throw new Error('A data do agendamento deve ser futura');
  }
});

module.exports = mongoose.model('Agendamento', AgendamentoSchema);