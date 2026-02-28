const mongoose = require('mongoose');

// Schema para itens do contrato
const itemContratoSchema = new mongoose.Schema({
  descricao: { 
    type: String, 
    required: [true, 'Descrição do item é obrigatória'],
    trim: true 
  },
  tipo: {
    type: String,
    enum: {
      values: ['sessao', 'procedimento', 'pacote', 'consulta'],
      message: 'Tipo de item inválido'
    },
    required: true
  },
  quantidade: { 
    type: Number, 
    required: true,
    min: [1, 'Quantidade deve ser pelo menos 1']
  },
  quantidadeUtilizada: { 
    type: Number, 
    default: 0,
    min: 0
  },
  valorUnitario: { 
    type: Number, 
    required: true,
    min: [0, 'Valor unitário não pode ser negativo']
  },
  valorTotal: { 
    type: Number, 
    required: true,
    min: [0, 'Valor total não pode ser negativo']
  },
  atendimentos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Paciente.atendimentos'
  }],
  status: {
    type: String,
    enum: ['ativo', 'concluido', 'cancelado'],
    default: 'ativo'
  }
});

// Schema principal do contrato
const contratoSchema = new mongoose.Schema({
  // Identificação
  numero: { 
    type: String, 
    required: [true, 'Número do contrato é obrigatório'],
    unique: true,
    trim: true 
  },
  paciente: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Paciente', 
    required: [true, 'Paciente é obrigatório'] 
  },

  // Tipo de contrato
  tipo: { 
    type: String, 
    enum: {
      values: ['pacote_sessoes', 'plano_mensal', 'procedimentos', 'adesao'],
      message: 'Tipo de contrato inválido'
    },
    required: [true, 'Tipo de contrato é obrigatório']
  },

  // Itens do contrato
  itens: [itemContratoSchema],

  // Valores
  valorTotal: { 
    type: Number, 
    required: true,
    min: [0, 'Valor total não pode ser negativo']
  },
  desconto: { 
    type: Number, 
    default: 0,
    min: [0, 'Desconto não pode ser negativo']
  },
  valorFinal: { 
    type: Number, 
    required: true,
    min: [0, 'Valor final não pode ser negativo']
  },
  entrada: {
    type: Number,
    default: 0,
    min: 0
  },
  saldoRestante: {
    type: Number,
    default: function() {
      return this.valorFinal - this.entrada;
    }
  },

  // Parcelamento
  parcelas: {
    quantidade: { type: Number, default: 1, min: 1 },
    valorParcela: Number,
    primeiroVencimento: Date,
    parcelasPagas: { type: Number, default: 0 }
  },

  // Forma de pagamento
  formaPagamento: { 
    type: String, 
    enum: {
      values: ['dinheiro', 'cartao_credito', 'cartao_debito', 'pix', 'transferencia', 'boleto', 'convenio'],
      message: 'Forma de pagamento inválida'
    },
    required: true
  },

  // Datas
  dataInicio: { 
    type: Date, 
    required: [true, 'Data de início é obrigatória'],
    default: Date.now 
  },
  dataFim: Date,
  dataAssinatura: { 
    type: Date, 
    default: Date.now 
  },

  // Status
  status: { 
    type: String, 
    enum: {
      values: ['ativo', 'concluido', 'cancelado', 'suspenso'],
      message: 'Status inválido'
    },
    default: 'ativo'
  },

  // Informações de convênio (se aplicável)
  convenio: {
    nome: String,
    numeroCarteirinha: String,
    autorizacao: String,
    validade: Date
  },

  // Observações e cláusulas
  observacoes: { 
    type: String,
    trim: true 
  },
  clausulas: [{
    titulo: String,
    texto: String
  }],

  // Renovação
  renovacaoAutomatica: { 
    type: Boolean, 
    default: false 
  },
  contratoRenovado: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contrato'
  },

  // Cancelamento
  dataCancelamento: Date,
  motivoCancelamento: String,
  canceladoPor: String,

  // Lançamentos financeiros relacionados
  lancamentos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LancamentoFinanceiro'
  }],

  // Auditoria
  criadoPor: { 
    type: String, 
    required: true 
  },
  atualizadoPor: String

}, {
  timestamps: true
});

// Índices para melhor performance
contratoSchema.index({ paciente: 1, status: 1 });
contratoSchema.index({ dataInicio: -1 });
contratoSchema.index({ status: 1, dataFim: 1 });

// Middleware para calcular valores antes de salvar
contratoSchema.pre('save', function(next) {
  // Calcular valor final
  this.valorFinal = this.valorTotal - this.desconto;
  
  // Calcular saldo restante
  this.saldoRestante = this.valorFinal - this.entrada;
  
  // Calcular valor da parcela se houver parcelamento
  if (this.parcelas && this.parcelas.quantidade > 1) {
    this.parcelas.valorParcela = this.saldoRestante / this.parcelas.quantidade;
  }
  
  // Gerar número do contrato se não existir
  if (!this.numero) {
    const ano = new Date().getFullYear();
    const mes = String(new Date().getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.numero = `CT-${ano}${mes}-${random}`;
  }
  
  next();
});

// Método para utilizar uma sessão/procedimento
contratoSchema.methods.utilizarItem = async function(itemIndex, atendimentoId) {
  const item = this.itens[itemIndex];
  
  if (!item) {
    throw new Error('Item não encontrado');
  }
  
  if (item.status !== 'ativo') {
    throw new Error('Item não está ativo');
  }
  
  if (item.quantidadeUtilizada >= item.quantidade) {
    throw new Error('Quantidade máxima já utilizada');
  }
  
  // Incrementar quantidade utilizada
  item.quantidadeUtilizada += 1;
  
  // Adicionar atendimento à lista
  if (atendimentoId) {
    item.atendimentos.push(atendimentoId);
  }
  
  // Verificar se item foi concluído
  if (item.quantidadeUtilizada >= item.quantidade) {
    item.status = 'concluido';
  }
  
  // Verificar se todos os itens foram concluídos
  const todosConcluidos = this.itens.every(i => i.status === 'concluido');
  if (todosConcluidos) {
    this.status = 'concluido';
    this.dataFim = new Date();
  }
  
  await this.save();
  return this;
};

// Método para registrar pagamento
contratoSchema.methods.registrarPagamento = async function(valor, formaPagamento, lancamentoId) {
  // Atualizar saldo restante
  this.saldoRestante -= valor;
  
  // Atualizar parcelas pagas se parcelado
  if (this.parcelas && this.parcelas.quantidade > 1) {
    this.parcelas.parcelasPagas += 1;
  }
  
  // Adicionar lançamento à lista
  if (lancamentoId) {
    this.lancamentos.push(lancamentoId);
  }
  
  await this.save();
  return this;
};

// Método para cancelar contrato
contratoSchema.methods.cancelar = async function(motivo, usuario) {
  this.status = 'cancelado';
  this.dataCancelamento = new Date();
  this.motivoCancelamento = motivo;
  this.canceladoPor = usuario;
  
  // Cancelar todos os itens ativos
  this.itens.forEach(item => {
    if (item.status === 'ativo') {
      item.status = 'cancelado';
    }
  });
  
  await this.save();
  return this;
};

// Método estático para buscar contratos ativos de um paciente
contratoSchema.statics.buscarAtivosPorPaciente = async function(pacienteId) {
  return await this.find({
    paciente: pacienteId,
    status: 'ativo'
  }).sort({ dataInicio: -1 });
};

// Método estático para buscar contratos próximos do vencimento
contratoSchema.statics.buscarProximosVencimento = async function(dias = 30) {
  const hoje = new Date();
  const dataLimite = new Date();
  dataLimite.setDate(hoje.getDate() + dias);
  
  return await this.find({
    status: 'ativo',
    dataFim: { $lte: dataLimite, $gte: hoje }
  }).populate('paciente', 'nome cpf telefone');
};

// Método estático para gerar relatório de contratos por período
contratoSchema.statics.relatorioPorPeriodo = async function(dataInicio, dataFim) {
  const query = {
    dataInicio: { $gte: dataInicio, $lte: dataFim }
  };

  const contratos = await this.find(query)
    .populate('paciente', 'nome')
    .sort({ dataInicio: -1 });

  const resumo = {
    totalContratos: contratos.length,
    valorTotal: contratos.reduce((acc, curr) => acc + curr.valorTotal, 0),
    valorRecebido: contratos.reduce((acc, curr) => acc + (curr.valorFinal - curr.saldoRestante), 0),
    valorAPagar: contratos.reduce((acc, curr) => acc + curr.saldoRestante, 0),
    porStatus: {
      ativos: contratos.filter(c => c.status === 'ativo').length,
      concluidos: contratos.filter(c => c.status === 'concluido').length,
      cancelados: contratos.filter(c => c.status === 'cancelado').length
    }
  };

  return {
    periodo: { inicio: dataInicio, fim: dataFim },
    resumo,
    contratos
  };
};

// Virtual para verificar saldo de sessões restantes
contratoSchema.virtual('sessoesRestantes').get(function() {
  if (this.tipo !== 'pacote_sessoes') return 0;
  
  return this.itens.reduce((total, item) => {
    if (item.tipo === 'sessao') {
      return total + (item.quantidade - item.quantidadeUtilizada);
    }
    return total;
  }, 0);
});

// Virtual para percentual de conclusão
contratoSchema.virtual('percentualConclusao').get(function() {
  if (this.itens.length === 0) return 0;
  
  const totalItens = this.itens.reduce((total, item) => total + item.quantidade, 0);
  const itensUtilizados = this.itens.reduce((total, item) => total + item.quantidadeUtilizada, 0);
  
  return Math.round((itensUtilizados / totalItens) * 100);
});

module.exports = mongoose.model('Contrato', contratoSchema);