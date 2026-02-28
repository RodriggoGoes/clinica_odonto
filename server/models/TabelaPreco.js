const mongoose = require('mongoose');

const itemTabelaSchema = new mongoose.Schema({
  codigo: { type: String, required: true }, // Código SIGTAP ou interno
  descricao: { type: String, required: true },
  tipo: { 
    type: String, 
    enum: ['consulta', 'procedimento', 'pacote', 'exame'],
    required: true 
  },
  especialidade: { 
    type: String, 
    enum: ['odontologia', 'psicologia', 'ambos'],
    default: 'ambos'
  },
  valor: { type: Number, required: true, min: 0 },
  ativo: { type: Boolean, default: true },
  observacoes: String
});

const TabelaPrecoSchema = new mongoose.Schema({
  nome: { type: String, required: true }, // "Tabela Padrão", "Tabela Convênio X"
  ativa: { type: Boolean, default: true },
  itens: [itemTabelaSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TabelaPreco', TabelaPrecoSchema);