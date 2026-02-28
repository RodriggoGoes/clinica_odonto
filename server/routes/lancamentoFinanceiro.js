const express = require('express');
const router = express.Router();
const LancamentoFinanceiro = require('../models/lancamentoFinanceiro');
const Paciente = require('../models/Paciente');
const authMiddleware = require('../middleware/auth');

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET /api/financeiro - Listar lançamentos com filtros
router.get('/', async (req, res) => {
  try {
    const { status, pacienteId, dataInicio, dataFim, tipo } = req.query;
    const query = {};

    if (status) query.status = status;
    if (pacienteId) query.paciente = pacienteId;
    if (tipo) query.tipo = tipo;
    
    if (dataInicio || dataFim) {
      query.createdAt = {};
      if (dataInicio) query.createdAt.$gte = new Date(dataInicio);
      if (dataFim) query.createdAt.$lte = new Date(dataFim);
    }

    const lancamentos = await LancamentoFinanceiro.find(query)
      .populate('paciente', 'nome cpf telefone')
      .sort({ createdAt: -1 });

    res.json(lancamentos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar lançamentos', error: error.message });
  }
});

// GET /api/financeiro/atrasados - Buscar lançamentos atrasados
router.get('/atrasados', async (req, res) => {
  try {
    const atrasados = await LancamentoFinanceiro.buscarAtrasados();
    res.json(atrasados);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar lançamentos atrasados', error: error.message });
  }
});

// GET /api/financeiro/paciente/:pacienteId - Buscar lançamentos de um paciente
router.get('/paciente/:pacienteId', async (req, res) => {
  try {
    const lancamentos = await LancamentoFinanceiro.buscarPorPaciente(req.params.pacienteId);
    res.json(lancamentos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar lançamentos do paciente', error: error.message });
  }
});

// GET /api/financeiro/relatorio - Gerar relatório por período
router.get('/relatorio', async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;
    
    if (!dataInicio || !dataFim) {
      return res.status(400).json({ message: 'Data de início e fim são obrigatórias' });
    }

    const relatorio = await LancamentoFinanceiro.relatorioPorPeriodo(
      new Date(dataInicio),
      new Date(dataFim)
    );

    res.json(relatorio);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao gerar relatório', error: error.message });
  }
});

// GET /api/financeiro/:id - Buscar lançamento por ID
router.get('/:id', async (req, res) => {
  try {
    const lancamento = await LancamentoFinanceiro.findById(req.params.id)
      .populate('paciente', 'nome cpf telefone endereco')
      .populate('atendimento');

    if (!lancamento) {
      return res.status(404).json({ message: 'Lançamento não encontrado' });
    }

    res.json(lancamento);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar lançamento', error: error.message });
  }
});

// POST /api/financeiro - Criar novo lançamento
router.post('/', async (req, res) => {
  try {
    // Verificar se paciente existe
    const paciente = await Paciente.findById(req.body.paciente);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    const novoLancamento = new LancamentoFinanceiro({
      ...req.body,
      registradoPor: req.userEmail || 'sistema'
    });

    await novoLancamento.save();
    
    // Popular para retornar com dados completos
    await novoLancamento.populate('paciente', 'nome cpf');

    res.status(201).json(novoLancamento);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar lançamento', error: error.message });
  }
});

// POST /api/financeiro/:id/baixar - Baixar pagamento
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

// POST /api/financeiro/:id/cancelar - Cancelar lançamento
router.post('/:id/cancelar', async (req, res) => {
  try {
    const { motivo } = req.body;
    const lancamento = await LancamentoFinanceiro.findById(req.params.id);

    if (!lancamento) {
      return res.status(404).json({ message: 'Lançamento não encontrado' });
    }

    await lancamento.cancelar(motivo, req.userEmail || 'sistema');

    res.json(lancamento);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/financeiro/:id - Atualizar lançamento (apenas se pendente)
router.put('/:id', async (req, res) => {
  try {
    const lancamento = await LancamentoFinanceiro.findById(req.params.id);

    if (!lancamento) {
      return res.status(404).json({ message: 'Lançamento não encontrado' });
    }

    if (lancamento.status !== 'pendente') {
      return res.status(400).json({ message: 'Apenas lançamentos pendentes podem ser editados' });
    }

    Object.assign(lancamento, req.body);
    await lancamento.save();

    res.json(lancamento);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar lançamento', error: error.message });
  }
});

// DELETE /api/financeiro/:id - Remover lançamento (apenas se pendente)
router.delete('/:id', async (req, res) => {
  try {
    const lancamento = await LancamentoFinanceiro.findById(req.params.id);

    if (!lancamento) {
      return res.status(404).json({ message: 'Lançamento não encontrado' });
    }

    if (lancamento.status !== 'pendente') {
      return res.status(400).json({ message: 'Apenas lançamentos pendentes podem ser removidos' });
    }

    await lancamento.deleteOne();
    res.json({ message: 'Lançamento removido com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover lançamento', error: error.message });
  }
});

module.exports = router;