const mongoose = require('mongoose');

const lancamentoFinanceiroSchema = new mongoose.Schema({
  // Referências
  paciente: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Paciente', 
    required: [true, 'Paciente é obrigatório'] 
  },
  atendimento: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Paciente.atendimentos' // Referência ao atendimento específico
  },
  contrato: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contrato'
  },

  // Informações básicas
  tipo: { 
    type: String, 
    enum: {
      values: ['consulta', 'procedimento', 'pacote', 'pagamento', 'desconto', 'cancelamento', 'ajuste'],
      message: 'Tipo de lançamento inválido'
    },
    required: [true, 'Tipo de lançamento é obrigatório']
  },
  descricao: { 
    type: String, 
    required: [true, 'Descrição é obrigatória'],
    trim: true 
  },

  // Valores
  valorBruto: { 
    type: Number, 
    required: [true, 'Valor bruto é obrigatório'],
    min: [0, 'Valor não pode ser negativo']
  },
  desconto: { 
    type: Number, 
    default: 0,
    min: [0, 'Desconto não pode ser negativo'],
    validate: {
      validator: function(v) {
        return v <= this.valorBruto;
      },
      message: 'Desconto não pode ser maior que o valor bruto'
    }
  },
  valorLiquido: { 
    type: Number, 
    required: true,
    min: [0, 'Valor líquido não pode ser negativo']
  },
  saldoDevedor: {
    type: Number,
    default: function() {
      return this.valorLiquido;
    }
  },

  // Status e datas
  status: { 
    type: String, 
    enum: {
      values: ['pendente', 'pago', 'cancelado', 'parcial', 'atrasado'],
      message: 'Status inválido'
    },
    default: 'pendente'
  },
  dataVencimento: { 
    type: Date, 
    required: [true, 'Data de vencimento é obrigatória'] 
  },
  dataPagamento: Date,
  dataCancelamento: Date,

  // Forma de pagamento
  formaPagamento: { 
    type: String, 
    enum: {
      values: ['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto', 'convenio', 'cheque'],
      message: 'Forma de pagamento inválida'
    }
  },

  // Detalhes de parcelamento
  parcelas: {
    quantidade: { type: Number, default: 1, min: 1 },
    numeroParcela: { type: Number, default: 1 },
    valorParcela: Number,
    parcelasPagas: { type: Number, default: 0 },
    parcelasRestantes: Number
  },

  // Informações de convênio
  convenio: {
    nome: String,
    numeroCarteirinha: String,
    autorizacao: String,
    dataAutorizacao: Date,
    valorCoberto: Number,
    valorPaciente: Number
  },

  // Informações de cheque
  cheque: {
    banco: String,
    agencia: String,
    conta: String,
    numero: String,
    emissor: String,
    dataCompensacao: Date
  },

  // Observações
  observacoes: { 
    type: String,
    trim: true 
  },

  // Auditoria
  registradoPor: { 
    type: String, 
    required: [true, 'Responsável pelo registro é obrigatório'] 
  },
  canceladoPor: String,
  motivoCancelamento: String,

  // Histórico de baixas parciais
  historicoBaixas: [{
    data: { type: Date, default: Date.now },
    valor: Number,
    formaPagamento: String,
    observacao: String,
    registradoPor: String
  }]

}, {
  timestamps: true // Adiciona createdAt e updatedAt automaticamente
});

// Índices para melhor performance
lancamentoFinanceiroSchema.index({ paciente: 1, status: 1 });
lancamentoFinanceiroSchema.index({ dataVencimento: 1, status: 1 });
lancamentoFinanceiroSchema.index({ createdAt: -1 });
lancamentoFinanceiroSchema.index({ status: 1, dataVencimento: 1 });

// Middleware para calcular valor líquido antes de salvar
lancamentoFinanceiroSchema.pre('save', function(next) {
  this.valorLiquido = this.valorBruto - this.desconto;
  
  if (!this.saldoDevedor || this.saldoDevedor === 0) {
    this.saldoDevedor = this.valorLiquido;
  }
  
  if (this.parcelas && this.parcelas.quantidade > 1) {
    this.parcelas.valorParcela = this.valorLiquido / this.parcelas.quantidade;
    this.parcelas.parcelasRestantes = this.parcelas.quantidade - this.parcelas.parcelasPagas;
  }
  
  next();
});

// Método para baixar pagamento (parcial ou total)
lancamentoFinanceiroSchema.methods.baixarPagamento = async function(valor, formaPagamento, observacao, usuario) {
  if (this.status === 'pago' || this.status === 'cancelado') {
    throw new Error(`Não é possível baixar um lançamento com status ${this.status}`);
  }

  if (valor > this.saldoDevedor) {
    throw new Error('Valor do pagamento não pode ser maior que o saldo devedor');
  }

  // Registrar no histórico
  this.historicoBaixas.push({
    data: new Date(),
    valor,
    formaPagamento,
    observacao,
    registradoPor: usuario
  });

  // Atualizar saldo devedor
  this.saldoDevedor -= valor;
  this.parcelas.parcelasPagas += 1;
  this.parcelas.parcelasRestantes = this.parcelas.quantidade - this.parcelas.parcelasPagas;

  // Atualizar status
  if (this.saldoDevedor === 0) {
    this.status = 'pago';
    this.dataPagamento = new Date();
  } else {
    this.status = 'parcial';
  }

  await this.save();
  return this;
};

// Método para cancelar lançamento
lancamentoFinanceiroSchema.methods.cancelar = async function(motivo, usuario) {
  if (this.status === 'pago') {
    throw new Error('Não é possível cancelar um lançamento já pago');
  }

  this.status = 'cancelado';
  this.dataCancelamento = new Date();
  this.motivoCancelamento = motivo;
  this.canceladoPor = usuario;

  await this.save();
  return this;
};

// Método estático para buscar lançamentos de um paciente
lancamentoFinanceiroSchema.statics.buscarPorPaciente = async function(pacienteId) {
  return await this.find({ paciente: pacienteId })
    .sort({ createdAt: -1 })
    .populate('atendimento');
};

// Método estático para buscar lançamentos atrasados
lancamentoFinanceiroSchema.statics.buscarAtrasados = async function() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  
  return await this.find({
    status: { $in: ['pendente', 'parcial'] },
    dataVencimento: { $lt: hoje }
  }).populate('paciente', 'nome cpf telefone');
};

// Método estático para gerar relatório por período
lancamentoFinanceiroSchema.statics.relatorioPorPeriodo = async function(dataInicio, dataFim) {
  const query = {
    createdAt: { $gte: dataInicio, $lte: dataFim },
    status: 'pago'
  };

  const lancamentos = await this.find(query).populate('paciente', 'nome');
  
  const total = lancamentos.reduce((acc, curr) => acc + curr.valorLiquido, 0);
  
  return {
    periodo: {
      inicio: dataInicio,
      fim: dataFim
    },
    totalLancamentos: lancamentos.length,
    valorTotal: total,
    porFormaPagamento: await this.aggregate([
      { $match: query },
      { $group: {
        _id: '$formaPagamento',
        total: { $sum: '$valorLiquido' },
        quantidade: { $sum: 1 }
      }}
    ]),
    lancamentos
  };
};

// Virtual para verificar se está atrasado
lancamentoFinanceiroSchema.virtual('estaAtrasado').get(function() {
  if (this.status !== 'pendente' && this.status !== 'parcial') return false;
  const hoje = new Date();
  const vencimento = new Date(this.dataVencimento);
  return vencimento < hoje;
});

module.exports = mongoose.model('LancamentoFinanceiro', lancamentoFinanceiroSchema);