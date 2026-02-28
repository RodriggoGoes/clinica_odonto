const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const auth = require('../middleware/auth');

// Cadastro de usuário (protegido: só admin)
router.post('/register', auth(['admin']), async (req, res) => {
  try {
    const { nome, email, senha, role } = req.body;

    if (!nome || !email || !senha || !role) {
      return res.status(400).json({ message: 'Todos os campos são obrigatórios: nome, email, senha, role.' });
    }

    if (senha.length < 6) {
      return res.status(400).json({ message: 'Senha deve ter pelo menos 6 caracteres.' });
    }

    if (!['recepcionista', 'dentista', 'psicologa', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role inválida. Opções: recepcionista, dentista, psicologa, admin.' });
    }

    let usuario = await Usuario.findOne({ email });
    if (usuario) {
      return res.status(400).json({ message: 'Email já cadastrado.' });
    }

    usuario = new Usuario({
      nome,
      email,
      senha,
      role
    });

    await usuario.save();

    const token = jwt.sign(
      { id: usuario._id, email: usuario.email, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      usuario: {
        id: usuario._id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role
      },
      message: 'Usuário cadastrado com sucesso!'
    });
  } catch (err) {
    console.error('Erro ao cadastrar usuário:', err);
    res.status(500).json({ message: 'Erro interno ao cadastrar usuário.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ message: 'Email e senha são obrigatórios.' });
    }

    const usuario = await Usuario.findOne({ email });
    if (!usuario) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const senhaCorreta = await usuario.compararSenha(senha);
    if (!senhaCorreta) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      { id: usuario._id, email: usuario.email, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      usuario: { 
        id: usuario._id, 
        nome: usuario.nome, 
        email: usuario.email, 
        role: usuario.role 
      },
      message: 'Login realizado com sucesso!'
    });
  } catch (err) {
    console.error('Erro no login:', err);
    res.status(500).json({ message: 'Erro interno ao logar.' });
  }
});

// Listar todos os usuários (apenas admin)
router.get('/', auth(['admin']), async (req, res) => {
  try {
    const usuarios = await Usuario.find().select('-senha');
    res.json(usuarios);
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    res.status(500).json({ message: 'Erro interno ao buscar usuários.' });
  }
});

// Lista usuários por role (com permissões adequadas)
router.get('/users', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { role } = req.query;
    const userRole = req.user.role;
    
    if (!role) {
      return res.status(400).json({ message: 'Role é obrigatória (use ?role=dentista ou ?role=psicologa)' });
    }

    // Validações de permissão
    if (userRole === 'psicologa' && role !== 'psicologa') {
      return res.status(403).json({ message: 'Psicólogas só podem visualizar outras psicólogas.' });
    }
    
    if (userRole === 'dentista' && role !== 'dentista') {
      return res.status(403).json({ message: 'Dentistas só podem visualizar outros dentistas.' });
    }

    if (!['dentista', 'psicologa'].includes(role)) {
      return res.status(400).json({ message: 'Role inválida. Use "dentista" ou "psicologa".' });
    }

    const users = await Usuario.find({ role }).select('nome email role').lean();
    res.json(users);
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    res.status(500).json({ message: 'Erro interno ao buscar usuários.' });
  }
});

// Rota com parâmetro para compatibilidade (usando a mesma lógica)
router.get('/users/:role', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { role } = req.params;
    const userRole = req.user.role;

    if (userRole === 'psicologa' && role !== 'psicologa') {
      return res.status(403).json({ message: 'Psicólogas só podem visualizar outras psicólogas.' });
    }
    
    if (userRole === 'dentista' && role !== 'dentista') {
      return res.status(403).json({ message: 'Dentistas só podem visualizar outros dentistas.' });
    }

    if (!['dentista', 'psicologa'].includes(role)) {
      return res.status(400).json({ message: 'Role inválida. Use "dentista" ou "psicologa".' });
    }

    const users = await Usuario.find({ role }).select('nome email role').lean();
    res.json(users);
  } catch (err) {
    console.error('Erro ao buscar usuários:', err);
    res.status(500).json({ message: 'Erro interno ao buscar usuários.' });
  }
});

// Deletar usuário (apenas admin)
router.delete('/:id', auth(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Não permitir deletar o próprio usuário
    const token = req.headers.authorization?.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (id === decoded.id) {
      return res.status(400).json({ message: 'Não é possível deletar seu próprio usuário' });
    }

    const usuario = await Usuario.findByIdAndDelete(id);
    if (!usuario) {
      return res.status(404).json({ message: 'Usuário não encontrado' });
    }

    res.json({ message: 'Usuário deletado com sucesso' });
  } catch (err) {
    console.error('Erro ao deletar usuário:', err);
    res.status(500).json({ message: 'Erro interno ao deletar usuário.' });
  }
});

module.exports = router;