const express = require('express');
const router = express.Router();
const Contrato = require('../models/contrato');
const Paciente = require('../models/Paciente');
const authMiddleware = require('../middleware/auth');

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET /api/contratos - Listar contratos com filtros
router.get('/', async (req, res) => {
  try {
    const { status, pacienteId, tipo, dataInicio, dataFim } = req.query;
    const query = {};

    if (status) query.status = status;
    if (pacienteId) query.paciente = pacienteId;
    if (tipo) query.tipo = tipo;
    
    if (dataInicio || dataFim) {
      query.dataInicio = {};
      if (dataInicio) query.dataInicio.$gte = new Date(dataInicio);
      if (dataFim) query.dataInicio.$lte = new Date(dataFim);
    }

    const contratos = await Contrato.find(query)
      .populate('paciente', 'nome cpf telefone')
      .sort({ createdAt: -1 });

    res.json(contratos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar contratos', error: error.message });
  }
});

// GET /api/contratos/ativos/paciente/:pacienteId - Contratos ativos do paciente
router.get('/ativos/paciente/:pacienteId', async (req, res) => {
  try {
    const contratos = await Contrato.buscarAtivosPorPaciente(req.params.pacienteId);
    res.json(contratos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar contratos ativos', error: error.message });
  }
});

// GET /api/contratos/proximos-vencimento - Contratos próximos do vencimento
router.get('/proximos-vencimento', async (req, res) => {
  try {
    const { dias } = req.query;
    const contratos = await Contrato.buscarProximosVencimento(dias ? parseInt(dias) : 30);
    res.json(contratos);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar contratos', error: error.message });
  }
});

// GET /api/contratos/relatorio - Relatório de contratos
router.get('/relatorio', async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;
    
    if (!dataInicio || !dataFim) {
      return res.status(400).json({ message: 'Data de início e fim são obrigatórias' });
    }

    const relatorio = await Contrato.relatorioPorPeriodo(
      new Date(dataInicio),
      new Date(dataFim)
    );

    res.json(relatorio);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao gerar relatório', error: error.message });
  }
});

// GET /api/contratos/:id - Buscar contrato por ID
router.get('/:id', async (req, res) => {
  try {
    const contrato = await Contrato.findById(req.params.id)
      .populate('paciente', 'nome cpf telefone endereco')
      .populate('itens.atendimentos')
      .populate('lancamentos');

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    res.json(contrato);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar contrato', error: error.message });
  }
});

// POST /api/contratos - Criar novo contrato
router.post('/', async (req, res) => {
  try {
    // Verificar se paciente existe
    const paciente = await Paciente.findById(req.body.paciente);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado' });
    }

    const novoContrato = new Contrato({
      ...req.body,
      criadoPor: req.userEmail || 'sistema'
    });

    await novoContrato.save();
    
    // Popular para retornar com dados completos
    await novoContrato.populate('paciente', 'nome cpf');

    res.status(201).json(novoContrato);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar contrato', error: error.message });
  }
});

// POST /api/contratos/:id/utilizar-item - Utilizar um item do contrato
router.post('/:id/utilizar-item', async (req, res) => {
  try {
    const { itemIndex, atendimentoId } = req.body;
    const contrato = await Contrato.findById(req.params.id);

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    await contrato.utilizarItem(itemIndex, atendimentoId);
    await contrato.populate('paciente', 'nome cpf');

    res.json(contrato);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/contratos/:id/registrar-pagamento - Registrar pagamento
router.post('/:id/registrar-pagamento', async (req, res) => {
  try {
    const { valor, formaPagamento, lancamentoId } = req.body;
    const contrato = await Contrato.findById(req.params.id);

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    await contrato.registrarPagamento(valor, formaPagamento, lancamentoId);
    await contrato.populate('paciente', 'nome cpf');

    res.json(contrato);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// POST /api/contratos/:id/cancelar - Cancelar contrato
router.post('/:id/cancelar', async (req, res) => {
  try {
    const { motivo } = req.body;
    const contrato = await Contrato.findById(req.params.id);

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    await contrato.cancelar(motivo, req.userEmail || 'sistema');
    await contrato.populate('paciente', 'nome cpf');

    res.json(contrato);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/contratos/:id - Atualizar contrato
router.put('/:id', async (req, res) => {
  try {
    const contrato = await Contrato.findById(req.params.id);

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    if (contrato.status !== 'ativo') {
      return res.status(400).json({ message: 'Apenas contratos ativos podem ser editados' });
    }

    Object.assign(contrato, {
      ...req.body,
      atualizadoPor: req.userEmail || 'sistema'
    });

    await contrato.save();
    await contrato.populate('paciente', 'nome cpf');

    res.json(contrato);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar contrato', error: error.message });
  }
});

// DELETE /api/contratos/:id - Remover contrato (apenas se ativo)
router.delete('/:id', async (req, res) => {
  try {
    const contrato = await Contrato.findById(req.params.id);

    if (!contrato) {
      return res.status(404).json({ message: 'Contrato não encontrado' });
    }

    if (contrato.status !== 'ativo') {
      return res.status(400).json({ message: 'Apenas contratos ativos podem ser removidos' });
    }

    await contrato.deleteOne();
    res.json({ message: 'Contrato removido com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover contrato', error: error.message });
  }
});

module.exports = router;