const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Paciente = require('../models/Paciente');
const FichaPsicologica = require('../models/FichaPsicologica');
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ========== CONFIGURAÇÃO DO MULTER PARA UPLOAD ==========
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'pacientes');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // PADRONIZADO: sempre usar o ID do paciente no nome
    cb(null, `paciente-${req.params.id}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Arquivo inválido. Apenas JPEG, PNG ou GIF.'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter, 
  limits: { fileSize: 5 * 1024 * 1024 }
});

// ========== ROTA DE UPLOAD DE FOTO ==========
// POST upload de foto para paciente existente - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM
router.post('/:id/foto', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), upload.single('foto'), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(id);
    if (!paciente) {
      // Remover arquivo temporário se paciente não encontrado
      if (req.file && req.file.path) fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Nenhuma foto enviada.' });
    }

    // Se já existir uma foto, remover a antiga
    if (paciente.foto) {
      const oldPhotoPath = path.join(__dirname, '..', 'uploads', 'pacientes', paciente.foto);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Salvar apenas o nome do arquivo
    paciente.foto = req.file.filename;
    await paciente.save();

    console.log('✅ Foto enviada com sucesso para paciente:', paciente.nome);
    res.json({ 
      message: 'Foto enviada com sucesso!', 
      foto: paciente.foto,
      paciente: {
        id: paciente._id,
        nome: paciente.nome,
        foto: paciente.foto
      }
    });

  } catch (err) {
    console.error('Erro ao fazer upload da foto:', err);
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: err.message });
  }
});

// ========== ROTAS CRUD ==========

// GET todos pacientes com busca
router.get('/', auth(['recepcionista', 'admin', 'dentista', 'psicologa']), async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    let query = {};
    
    if (search) {
      query = { 
        $or: [
          { nome: { $regex: search, $options: 'i' } }, 
          { cpf: { $regex: search } }
        ] 
      };
    }

    const pacientes = await Paciente.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ nome: 1 })
      .exec();

    const count = await Paciente.countDocuments(query);

    res.json({
      pacientes,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (err) {
    console.error('Erro ao buscar pacientes:', err);
    res.status(500).json({ message: err.message });
  }
});

// GET paciente por ID com fichas detalhadas
router.get('/:id', auth(['recepcionista', 'admin', 'dentista', 'psicologa']), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(req.params.id).lean();
      
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    // Buscar todas as fichas psicológicas do paciente (sem duplicatas)
    const todasFichas = await FichaPsicologica.find({
      _id: { $in: paciente.fichasPsicologicas || [] }
    }).lean();

    // Para cada atendimento no histórico, buscar as fichas associadas
    const historicoComFichas = await Promise.all(
      (paciente.historico || []).map(async (atendimento) => {
        if (atendimento.fichasPsicologicas && atendimento.fichasPsicologicas.length > 0) {
          const fichasDoAtendimento = await FichaPsicologica.find({
            _id: { $in: atendimento.fichasPsicologicas }
          }).lean();
          return {
            ...atendimento,
            fichasDetalhadas: fichasDoAtendimento // Nome padronizado
          };
        }
        return atendimento;
      })
    );

    res.json({
      ...paciente,
      historico: historicoComFichas,
      fichasDetalhadas: todasFichas
    });

  } catch (err) {
    console.error('Erro ao buscar paciente:', err);
    res.status(500).json({ message: err.message });
  }
});

// POST novo paciente
router.post('/', auth(['recepcionista', 'admin','dentista', 'psicologa']), async (req, res) => {
  try {
    const { nome, cpf, dataNascimento, endereco, telefone, email } = req.body;

    if (!nome || !cpf || !dataNascimento) {
      return res.status(400).json({ message: 'Nome, CPF e data de nascimento são obrigatórios.' });
    }

    const cpfLimpo = cpf.replace(/\D/g, '');
    const pacienteExistente = await Paciente.findOne({ cpf: cpfLimpo });
    if (pacienteExistente) {
      return res.status(400).json({ message: 'CPF já cadastrado.' });
    }

    const paciente = new Paciente({
      nome: nome.trim(),
      cpf: cpfLimpo,
      dataNascimento: new Date(dataNascimento),
      endereco: endereco?.trim(),
      telefone: telefone?.replace(/\D/g, ''),
      email: email?.trim().toLowerCase(),
    });

    await paciente.save();

    res.status(201).json({ 
      message: 'Paciente cadastrado com sucesso.', 
      paciente
    });

  } catch (err) {
    console.error('Erro ao cadastrar paciente:', err);
    
    if (err.code === 11000) {
      return res.status(400).json({ message: 'CPF já cadastrado no sistema.' });
    }
    
    res.status(500).json({ message: err.message });
  }
});

// PUT atualizar paciente
router.put('/:id', auth(['recepcionista', 'admin','dentista', 'psicologa']), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    const { nome, cpf, dataNascimento, endereco, telefone, email } = req.body;

    const cpfLimpo = cpf?.replace(/\D/g, '');
    if (cpfLimpo && cpfLimpo !== paciente.cpf) {
      const cpfExistente = await Paciente.findOne({ cpf: cpfLimpo });
      if (cpfExistente) {
        return res.status(400).json({ message: 'CPF já cadastrado para outro paciente.' });
      }
      paciente.cpf = cpfLimpo;
    }

    if (nome) paciente.nome = nome.trim();
    if (dataNascimento) paciente.dataNascimento = new Date(dataNascimento);
    if (endereco !== undefined) paciente.endereco = endereco.trim() || undefined;
    if (telefone !== undefined) paciente.telefone = telefone.replace(/\D/g, '') || undefined;
    if (email !== undefined) paciente.email = email.trim().toLowerCase() || undefined;

    await paciente.save();
    res.json({ 
      message: 'Paciente atualizado com sucesso.', 
      paciente 
    });

  } catch (err) {
    console.error('Erro ao atualizar paciente:', err);
    res.status(500).json({ message: err.message });
  }
});

// DELETE paciente
router.delete('/:id', auth(['admin']), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    if (paciente.foto) {
      const fotoPath = path.join(__dirname, '..', 'uploads', 'pacientes', paciente.foto);
      if (fs.existsSync(fotoPath)) {
        fs.unlinkSync(fotoPath);
      }
    }

    await paciente.deleteOne();
    res.json({ message: 'Paciente deletado com sucesso.' });

  } catch (err) {
    console.error('Erro ao deletar paciente:', err);
    res.status(500).json({ message: err.message });
  }
});

// POST adicionar atendimento ao histórico
router.post('/:id/atendimentos', auth(['dentista', 'psicologa']), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(req.params.id);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    const { descricao, odontograma, dentista, psicologa, fichasPsicologicas } = req.body;
    
    // Buscar as fichas completas para incluir na resposta
    let fichasDetalhadas = [];
    if (fichasPsicologicas && fichasPsicologicas.length > 0) {
      fichasDetalhadas = await FichaPsicologica.find({
        '_id': { $in: fichasPsicologicas }
      }).lean();
    }
    
    const novoAtendimento = { 
      descricao, 
      odontograma,
      dentista,
      psicologa,
      data: new Date(),
      fichasPsicologicas: fichasPsicologicas || []
    };

    paciente.historico.push(novoAtendimento);
    await paciente.save();

    // Retornar o atendimento com as fichas detalhadas
    const atendimentoSalvo = paciente.historico[paciente.historico.length - 1];
    
    res.json({ 
      message: 'Atendimento adicionado com sucesso.', 
      atendimento: {
        ...atendimentoSalvo.toObject(),
        fichasDetalhadas // Nome padronizado
      }
    });

  } catch (err) {
    console.error('Erro ao adicionar atendimento:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;