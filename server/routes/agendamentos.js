const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Agendamento = require('../models/Agendamento');
const Usuario = require('../models/Usuario');
const Paciente = require('../models/Paciente');
const auth = require('../middleware/auth');

// GET todos agendamentos (com filtros) - PERMISSÕES MANTIDAS
router.get('/', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { dataInicio, dataFim, status, pacienteId, profissional } = req.query;
    const userRole = req.user.role;
    const userEmail = req.user.email;

    let query = {};

    if (dataInicio || dataFim) {
      query.data = {};
      if (dataInicio) query.data.$gte = new Date(dataInicio);
      if (dataFim) query.data.$lte = new Date(dataFim);
    }

    if (status && status !== 'todos') {
      query.status = status;
    }

    if (pacienteId && mongoose.Types.ObjectId.isValid(pacienteId)) {
      query.paciente = pacienteId;
    }

    if (profissional && profissional !== 'todos') {
      query.$or = [
        { dentista: profissional },
        { psicologa: profissional }
      ];
    }

    // Filtros por papel do usuário
    if (userRole === 'psicologa') {
      query.psicologa = userEmail;
    } else if (userRole === 'dentista') {
      query.dentista = userEmail;
    }

    console.log('🔍 Query de agendamentos:', query);

    const agendamentos = await Agendamento.find(query)
      .populate('paciente', 'nome cpf telefone email foto')
      .sort({ data: 1 })
      .lean();

    console.log(`✅ Encontrados ${agendamentos.length} agendamentos`);
    return res.json(agendamentos);
  } catch (err) {
    console.error('❌ Erro ao buscar agendamentos:', err);
    return res.status(500).json({ message: err.message });
  }
});

// GET agendamento por ID
router.get('/:id', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do agendamento inválido.' });
    }

    const agendamento = await Agendamento.findById(id)
      .populate('paciente', 'nome cpf telefone email foto')
      .lean();

    if (!agendamento) {
      return res.status(404).json({ message: 'Agendamento não encontrado.' });
    }

    res.json(agendamento);
  } catch (err) {
    console.error('❌ Erro ao buscar agendamento:', err);
    res.status(500).json({ message: err.message });
  }
});

// POST novo agendamento - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM AGENDAR
router.post('/', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { data, paciente, dentista, psicologa, procedimento, status, observacoes } = req.body;

    // Validações
    if (!mongoose.Types.ObjectId.isValid(paciente)) {
      return res.status(400).json({ message: 'ID do paciente inválido.' });
    }

    const pacienteExiste = await Paciente.findById(paciente);
    if (!pacienteExiste) {
      return res.status(404).json({ message: 'Paciente não encontrado.' });
    }

    const dataAgendamento = new Date(data);
    if (isNaN(dataAgendamento.getTime())) {
      return res.status(400).json({ message: 'Data inválida.' });
    }

    // Validar se a data é futura
    if (dataAgendamento < new Date()) {
      return res.status(400).json({ message: 'A data do agendamento deve ser futura.' });
    }

    // Validar profissional
    if (!dentista && !psicologa) {
      return res.status(400).json({ message: 'Selecione um dentista ou psicóloga.' });
    }

    if (dentista) {
      const profissional = await Usuario.findOne({ email: dentista, role: 'dentista' });
      if (!profissional) {
        return res.status(400).json({ message: 'Dentista não encontrado ou não autorizado.' });
      }
    }

    if (psicologa) {
      const profissional = await Usuario.findOne({ email: psicologa, role: 'psicologa' });
      if (!profissional) {
        return res.status(400).json({ message: 'Psicóloga não encontrada ou não autorizada.' });
      }
    }

    // Verificar conflito de horário
    const conflito = await Agendamento.findOne({
      $or: [
        { dentista: dentista },
        { psicologa: psicologa }
      ],
      data: {
        $gte: new Date(dataAgendamento.getTime() - 30 * 60000),
        $lte: new Date(dataAgendamento.getTime() + 30 * 60000)
      },
      status: { $nin: ['cancelado', 'concluído'] }
    });

    if (conflito) {
      return res.status(400).json({ 
        message: 'Já existe um agendamento para este profissional no horário próximo.' 
      });
    }

    const novoAgendamento = new Agendamento({
      data: dataAgendamento,
      paciente,
      dentista: dentista || undefined,
      psicologa: psicologa || undefined,
      procedimento,
      status: status || 'agendado',
      observacoes
    });

    await novoAgendamento.save();

    const agendamentoPopulado = await Agendamento.findById(novoAgendamento._id)
      .populate('paciente', 'nome cpf telefone email foto')
      .lean();

    console.log('✅ Agendamento criado:', agendamentoPopulado);
    return res.status(201).json(agendamentoPopulado);
  } catch (err) {
    console.error('❌ Erro ao criar agendamento:', err);
    return res.status(500).json({ message: err.message });
  }
});

// PUT atualizar agendamento (reagendar) - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM REAGENDAR
router.put('/:id', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { data, dentista, psicologa, procedimento, status, observacoes, motivoReagendamento } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do agendamento inválido.' });
    }

    const agendamento = await Agendamento.findById(id);
    if (!agendamento) {
      return res.status(404).json({ message: 'Agendamento não encontrado.' });
    }

    // Verificar se o usuário tem permissão para editar este agendamento
    const userRole = req.user.role;
    const userEmail = req.user.email;

    // Admin pode editar qualquer um
    if (userRole !== 'admin') {
      // Psicóloga só pode editar agendamentos dela
      if (userRole === 'psicologa' && agendamento.psicologa !== userEmail) {
        return res.status(403).json({ message: 'Você só pode editar seus próprios agendamentos.' });
      }
      // Dentista só pode editar agendamentos dele
      if (userRole === 'dentista' && agendamento.dentista !== userEmail) {
        return res.status(403).json({ message: 'Você só pode editar seus próprios agendamentos.' });
      }
    }

    // Se for um reagendamento (data alterada)
    if (data && new Date(data).getTime() !== agendamento.data.getTime()) {
      const novaData = new Date(data);
      
      if (isNaN(novaData.getTime())) {
        return res.status(400).json({ message: 'Data inválida.' });
      }

      if (novaData < new Date()) {
        return res.status(400).json({ message: 'A nova data deve ser futura.' });
      }

      // Adicionar ao histórico de reagendamentos
      agendamento.historicoReagendamentos.push({
        dataOriginal: agendamento.data,
        dataReagendada: novaData,
        motivo: motivoReagendamento || 'Reagendamento solicitado',
        reagendadoPor: req.user.email
      });

      agendamento.data = novaData;
      agendamento.status = 'reagendado';
    }

    // Atualizar outros campos
    if (dentista) agendamento.dentista = dentista;
    if (psicologa) agendamento.psicologa = psicologa;
    if (procedimento) agendamento.procedimento = procedimento;
    if (status) agendamento.status = status;
    if (observacoes !== undefined) agendamento.observacoes = observacoes;

    await agendamento.save();

    const agendamentoAtualizado = await Agendamento.findById(id)
      .populate('paciente', 'nome cpf telefone email foto')
      .lean();

    console.log('✅ Agendamento atualizado:', agendamentoAtualizado);
    return res.json(agendamentoAtualizado);
  } catch (err) {
    console.error('❌ Erro ao atualizar agendamento:', err);
    return res.status(500).json({ message: err.message });
  }
});

// DELETE cancelar agendamento - AGORA DENTISTAS E PSICÓLOGAS TAMBÉM PODEM CANCELAR
// DELETE cancelar agendamento
router.delete('/:id', auth(['recepcionista', 'dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do agendamento inválido.' });
    }

    const agendamento = await Agendamento.findById(id);
    if (!agendamento) {
      return res.status(404).json({ message: 'Agendamento não encontrado.' });
    }

    // Verificar se o usuário tem permissão para cancelar este agendamento
    const userRole = req.user.role;
    const userEmail = req.user.email;

    console.log('Verificando role:', userRole, 'em', ['recepcionista', 'dentista', 'psicologa', 'admin']);

    if (userRole !== 'admin') {
      if (userRole === 'psicologa' && agendamento.psicologa !== userEmail) {
        return res.status(403).json({ message: 'Você só pode cancelar seus próprios agendamentos.' });
      }
      if (userRole === 'dentista' && agendamento.dentista !== userEmail) {
        return res.status(403).json({ message: 'Você só pode cancelar seus próprios agendamentos.' });
      }
      // Recepcionista pode cancelar qualquer um (já está autorizado pela rota)
    }

    // Soft delete - apenas marca como cancelado
    agendamento.status = 'cancelado';
    
    // USAR updateOne EM VEZ DE save PARA EVITAR VALIDAÇÕES
    await Agendamento.updateOne(
      { _id: id },
      { $set: { status: 'cancelado' } }
    );

    console.log('✅ Agendamento cancelado:', id);
    return res.json({ 
      message: 'Agendamento cancelado com sucesso.',
      agendamento: { ...agendamento.toObject(), status: 'cancelado' }
    });
  } catch (err) {
    console.error('❌ Erro ao cancelar agendamento:', err);
    return res.status(500).json({ message: err.message });
  }
});

// POST concluir agendamento
router.post('/:id/concluir', auth(['dentista', 'psicologa', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'ID do agendamento inválido.' });
    }

    const agendamento = await Agendamento.findById(id);
    if (!agendamento) {
      return res.status(404).json({ message: 'Agendamento não encontrado.' });
    }

    agendamento.status = 'concluído';
    await agendamento.save();

    console.log('✅ Agendamento concluído:', id);
    return res.json({ message: 'Atendimento concluído com sucesso.' });
  } catch (err) {
    console.error('❌ Erro ao concluir agendamento:', err);
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;