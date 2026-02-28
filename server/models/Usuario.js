const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UsuarioSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  senha: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['recepcionista', 'dentista', 'psicologa', 'admin'],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hook assíncrono moderno: RETORNA PROMISE (sem next!)
UsuarioSchema.pre('save', async function () {
  // Só executa se a senha foi modificada
  if (!this.isModified('senha')) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.senha = await bcrypt.hash(this.senha, salt);
    console.log('Senha criptografada automaticamente:', this.senha.substring(0, 10) + '...');
  } catch (err) {
    console.error('Erro ao criptografar senha:', err);
    throw err;  // lança erro para o save falhar
  }
});

// Método auxiliar para comparar senha no login
UsuarioSchema.methods.compararSenha = async function (senhaDigitada) {
  return await bcrypt.compare(senhaDigitada, this.senha);
};

module.exports = mongoose.model('Usuario', UsuarioSchema);