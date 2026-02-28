const express = require('express');
const router = express.Router();
const FichaPsicologica = require('../models/FichaPsicologica');
const Paciente = require('../models/Paciente');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');

// GET todas as fichas de um paciente (SEM DUPLICATAS)
router.get('/paciente/:pacienteId', auth(['psicologa', 'admin']), async (req, res) => {
  try {
    console.log('🔍 Buscando fichas para pacienteId:', req.params.pacienteId);
    
    if (!mongoose.Types.ObjectId.isValid(req.params.pacienteId)) {
      console.log('❌ Erro: ID de paciente inválido:', req.params.pacienteId);
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    // Buscar todas as fichas e garantir que não haja duplicatas
    const fichas = await FichaPsicologica.find({ paciente: req.params.pacienteId })
      .populate('paciente', 'nome email')
      .sort({ dataCriacao: -1 })
      .lean(); // Usar lean() para objetos JavaScript puros

    // Remover duplicatas manualmente (garantia extra)
    const fichasUnicas = [];
    const idsVistos = new Set();
    
    for (const ficha of fichas) {
      if (!idsVistos.has(ficha._id.toString())) {
        idsVistos.add(ficha._id.toString());
        fichasUnicas.push(ficha);
      }
    }

    console.log(`✅ Encontradas ${fichasUnicas.length} fichas únicas para o paciente`);
    return res.json(fichasUnicas);
    
  } catch (err) {
    console.error('❌ Erro ao buscar fichas:', err);
    return res.status(500).json({ message: 'Erro ao buscar fichas: ' + err.message });
  }
});

// GET ficha específica por ID
router.get('/:id', auth(['psicologa', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de ficha inválido.' });
    }

    const ficha = await FichaPsicologica.findById(id)
      .populate('paciente', 'nome email telefone');

    if (!ficha) {
      return res.status(404).json({ message: 'Ficha não encontrada.' });
    }

    return res.json(ficha);
  } catch (err) {
    console.error('Erro ao buscar ficha:', err);
    return res.status(500).json({ message: err.message });
  }
});

// POST criar nova ficha - com verificação de duplicidade
router.post('/', auth(['psicologa']), async (req, res) => {
  try {
    const { pacienteId, tipo, psicologa, data, anamneseAdulto, anamneseInfantil, fichaSintese, evolucao } = req.body;

    console.log('📥 REQUISIÇÃO RECEBIDA:');
    console.log('📥 Body completo:', JSON.stringify(req.body, null, 2));
    console.log('📥 Headers:', req.headers);
    console.log('📥 Usuário:', req.user);

    console.log('📝 Recebendo requisição para criar ficha:', { pacienteId, tipo });

    // Validar pacienteId
    if (!mongoose.Types.ObjectId.isValid(pacienteId)) {
      return res.status(400).json({ message: 'ID de paciente inválido.' });
    }

    const paciente = await Paciente.findById(pacienteId);
    if (!paciente) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    // Validar tipo de ficha
    if (!['AnamneseInfantil', 'AnamneseAdulto', 'FichaSintese', 'Evolucao'].includes(tipo)) {
      return res.status(400).json({ message: 'Tipo de ficha inválido.' });
    }

    // VERIFICAR SE JÁ EXISTE UMA FICHA IDÊNTICA (evitar duplicatas)
    // Esta é uma verificação simples - você pode ajustar conforme necessidade
    let fichaExistente = null;
    
    if (tipo === 'AnamneseAdulto' && anamneseAdulto) {
      fichaExistente = await FichaPsicologica.findOne({
        paciente: pacienteId,
        tipo: 'AnamneseAdulto',
        'anamneseAdulto.dadosIdentificacao.nome': anamneseAdulto.dadosIdentificacao?.nome,
        'anamneseAdulto.historiaDoencaAtual': anamneseAdulto.historiaDoencaAtual
      });
    }

    if (fichaExistente) {
      console.log('⚠️ Ficha já existe, retornando existente:', fichaExistente._id);
      return res.status(200).json(fichaExistente);
    }

    // Preparar objeto da ficha
    const fichaData = {
      paciente: pacienteId,
      tipo,
      psicologa: psicologa || req.user.email,
      dataCriacao: data ? new Date(data) : new Date(),
    };

    // Adicionar o campo específico baseado no tipo
    if (tipo === 'AnamneseAdulto' && anamneseAdulto) {
      fichaData.anamneseAdulto = anamneseAdulto;
    } else if (tipo === 'AnamneseInfantil' && anamneseInfantil) {
      fichaData.anamneseInfantil = anamneseInfantil;
    } else if (tipo === 'FichaSintese' && fichaSintese) {
      fichaData.fichaSintese = fichaSintese;
    } else if (tipo === 'Evolucao' && evolucao) {
      fichaData.evolucao = evolucao;
    } else {
      return res.status(400).json({ message: `Dados para ${tipo} não fornecidos.` });
    }

    // Criar nova ficha
    const ficha = new FichaPsicologica(fichaData);
    await ficha.save();

    // Associar ficha ao paciente (evitar duplicatas)
    if (!paciente.fichasPsicologicas) {
      paciente.fichasPsicologicas = [];
    }
    
    // Verificar se a ficha já não está associada
    if (!paciente.fichasPsicologicas.includes(ficha._id)) {
      paciente.fichasPsicologicas.push(ficha._id);
      await paciente.save();
    }

    console.log('✅ Ficha criada com sucesso. ID:', ficha._id);
    return res.status(201).json(ficha);

  } catch (err) {
    console.error('❌ Erro ao criar ficha:', err);
    return res.status(500).json({ message: err.message });
  }
});

// PUT atualizar ficha
router.put('/:id', auth(['psicologa']), async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo, data, anamneseAdulto, anamneseInfantil, fichaSintese, evolucao } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de ficha inválido.' });
    }

    const ficha = await FichaPsicologica.findById(id);
    if (!ficha) {
      return res.status(404).json({ message: 'Ficha não encontrada.' });
    }

    // Verificar se a psicóloga é a mesma que criou
    if (ficha.psicologa !== req.user.email && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Você não tem permissão para editar esta ficha.' });
    }

    // Atualizar campos
    if (data) ficha.dataCriacao = new Date(data);
    
    // Atualizar o campo específico baseado no tipo
    if (tipo === 'AnamneseAdulto' && anamneseAdulto) {
      ficha.anamneseAdulto = { ...ficha.anamneseAdulto, ...anamneseAdulto };
    } else if (tipo === 'AnamneseInfantil' && anamneseInfantil) {
      ficha.anamneseInfantil = { ...ficha.anamneseInfantil, ...anamneseInfantil };
    } else if (tipo === 'FichaSintese' && fichaSintese) {
      ficha.fichaSintese = { ...ficha.fichaSintese, ...fichaSintese };
    } else if (tipo === 'Evolucao' && evolucao) {
      ficha.evolucao = { ...ficha.evolucao, ...evolucao };
    }

    await ficha.save();
    console.log('✅ Ficha atualizada:', ficha._id);
    return res.json(ficha);

  } catch (err) {
    console.error('❌ Erro ao atualizar ficha:', err);
    return res.status(500).json({ message: err.message });
  }
});

// POST adicionar sessão à ficha
router.post('/:id/sessao', auth(['psicologa']), async (req, res) => {
  try {
    const { id } = req.params;
    const { numero, diaSemana, data, comparecimento } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de ficha inválido.' });
    }

    const ficha = await FichaPsicologica.findById(id);
    if (!ficha) {
      return res.status(404).json({ message: 'Ficha não encontrada.' });
    }

    // Validar dados da sessão
    if (!numero || !diaSemana || !data || !comparecimento) {
      return res.status(400).json({ 
        message: 'Campos obrigatórios: numero, diaSemana, data, comparecimento' 
      });
    }

    ficha.sessoes.push({
      numero,
      diaSemana,
      data: new Date(data),
      comparecimento
    });

    await ficha.save();
    console.log('✅ Sessão adicionada à ficha:', ficha._id);
    return res.json(ficha);

  } catch (err) {
    console.error('❌ Erro ao adicionar sessão:', err);
    return res.status(500).json({ message: err.message });
  }
});

// DELETE ficha (apenas admin)
router.delete('/:id', auth(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID de ficha inválido.' });
    }

    const ficha = await FichaPsicologica.findByIdAndDelete(id);
    if (!ficha) {
      return res.status(404).json({ message: 'Ficha não encontrada.' });
    }

    // Remover referência do paciente
    await Paciente.updateMany(
      { fichasPsicologicas: id },
      { $pull: { fichasPsicologicas: id } }
    );

    console.log('✅ Ficha deletada:', id);
    return res.json({ message: 'Ficha deletada com sucesso.' });

  } catch (err) {
    console.error('❌ Erro ao deletar ficha:', err);
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;