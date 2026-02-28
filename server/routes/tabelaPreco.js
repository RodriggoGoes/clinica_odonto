const express = require('express');
const router = express.Router();
const TabelaPreco = require('../models/tabelaPreco');
const authMiddleware = require('../middleware/auth');

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// GET /api/tabelas/ativas - Listar tabelas ativas
router.get('/ativas', async (req, res) => {
  console.log('📢 Rota /api/tabelas/ativas foi chamada!');
  console.log('👤 Usuário autenticado:', req.userEmail);
  try {
    const tabelas = await TabelaPreco.find({ ativa: true }).sort({ nome: 1 });
    console.log(`✅ Encontradas ${tabelas.length} tabelas ativas`);
    res.json(tabelas);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar tabelas ativas', error: error.message });
  }
});

// GET /api/tabelas - Listar todas as tabelas
router.get('/', async (req, res) => {
  try {
    const tabelas = await TabelaPreco.find().sort({ createdAt: -1 });
    res.json(tabelas);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar tabelas', error: error.message });
  }
});

// GET /api/tabelas/:id - Buscar tabela por ID
router.get('/:id', async (req, res) => {
  try {
    const tabela = await TabelaPreco.findById(req.params.id);
    if (!tabela) {
      return res.status(404).json({ message: 'Tabela não encontrada' });
    }
    res.json(tabela);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar tabela', error: error.message });
  }
});

// POST /api/tabelas - Criar nova tabela
router.post('/', async (req, res) => {
  try {
    const { nome, descricao, itens } = req.body;
    
    // Validar se já existe tabela com este nome
    const tabelaExistente = await TabelaPreco.findOne({ nome });
    if (tabelaExistente) {
      return res.status(400).json({ message: 'Já existe uma tabela com este nome' });
    }

    const novaTabela = new TabelaPreco({
      nome,
      descricao,
      itens: itens || [],
      criadoPor: req.userEmail || 'sistema'
    });

    await novaTabela.save();
    res.status(201).json(novaTabela);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar tabela', error: error.message });
  }
});

// POST /api/tabelas/:id/itens - Adicionar item à tabela
router.post('/:id/itens', async (req, res) => {
  try {
    const tabela = await TabelaPreco.findById(req.params.id);
    if (!tabela) {
      return res.status(404).json({ message: 'Tabela não encontrada' });
    }

    // Verificar se código já existe na tabela
    const codigoExistente = tabela.itens.find(item => item.codigo === req.body.codigo);
    if (codigoExistente) {
      return res.status(400).json({ message: 'Código já existe nesta tabela' });
    }

    tabela.itens.push(req.body);
    await tabela.save();

    res.status(201).json(tabela);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao adicionar item', error: error.message });
  }
});

module.exports = router;