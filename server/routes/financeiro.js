const express = require('express');
const router = express.Router();
const LancamentoFinanceiro = require('../models/lancamentoFinanceiro');
const authMiddleware = require('../middleware/auth');

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET /api/financeiro - Listar lançamentos
router.get('/', async (req, res) => {
  try {
    const { status, pacienteId, dataInicio, dataFim } = req.query;
    const query = {};

    if (status) query.status = status;
    if (pacienteId) query.paciente = pacienteId;
    
    if (dataInicio || dataFim) {
      query.createdAt = {};
      if (dataInicio) query.createdAt.$gte = new Date(dataInicio);
      if (dataFim) query.createdAt.$lte = new Date(dataFim);
    }

    const lancamentos = await LancamentoFinanceiro.find(query)
      .populate('paciente', 'nome cpf')
      .sort({ createdAt: -1 });

    res.json(lancamentos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar lançamentos', error: error.message });
  }
});

// POST /api/financeiro - Criar lançamento
router.post('/', async (req, res) => {
  try {
    const novoLancamento = new LancamentoFinanceiro({
      ...req.body,
      registradoPor: req.userEmail || 'sistema'
    });

    await novoLancamento.save();
    await novoLancamento.populate('paciente', 'nome cpf');
    
    res.status(201).json(novoLancamento);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar lançamento', error: error.message });
  }
});

// POST /api/financeiro/:id/baixar - Registrar pagamento
router.post('/:id/baixar', async (req, res) => {
  try {
    const { valor, formaPagamento, observacao } = req.body;
    const lancamento = await LancamentoFinanceiro.findById(req.params.id);

    if (!lancamento) {
      return res.status(404).json({ message: 'Lançamento não encontrado' });
    }

    await lancamento.baixarPagamento(
      valor, 
      formaPagamento, 
      observacao, 
      req.userEmail || 'sistema'
    );

    res.json(lancamento);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;