require('dotenv').config();
console.log('JWT_SECRET carregado:', process.env.JWT_SECRET);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const pacientesRoutes = require('./routes/pacientes');
const agendamentosRoutes = require('./routes/agendamentos');
const usuariosRoutes = require('./routes/usuarios');
const fichasPsicologicasRoutes = require('./routes/fichasPsicologicas');
const tabelaPrecoRoutes = require('./routes/tabelaPreco');
const lancamentoFinanceiroRoutes = require('./routes/lancamentoFinanceiro');
const contratoRoutes = require('./routes/contrato');
const financeiroRoutes = require('./routes/financeiro');

const app = express();

app.use(cors({ origin: ['http://localhost:3000','http://localhost:5173','http://127.0.0.1:5173'] }));
app.use(express.json());
app.use('/uploads/pacientes', express.static(path.join(__dirname, 'Uploads/pacientes')));

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clinica_odonto')
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

// Registro de rotas
console.log('Registrando rotas...');
app.use('/api/pacientes', pacientesRoutes);
console.log('Rota /api/pacientes registrada');
app.use('/api/agendamentos', agendamentosRoutes);
console.log('Rota /api/agendamentos registrada');
app.use('/api/usuarios', usuariosRoutes);
console.log('Rota /api/usuarios registrada');
app.use('/api/fichasPsicologicas', fichasPsicologicasRoutes);
console.log('Rota /api/fichasPsicologicas registrada');
app.use('/api/tabelas', tabelaPrecoRoutes);
app.use('/api/financeiro', lancamentoFinanceiroRoutes);
app.use('/api/contratos', contratoRoutes);


// Tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro no servidor:', err.stack);
  res.status(500).json({ message: 'Erro interno do servidor', error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});