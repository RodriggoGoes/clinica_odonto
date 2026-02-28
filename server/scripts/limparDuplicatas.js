// scripts/limparDuplicatas.js
const mongoose = require('mongoose');
const FichaPsicologica = require('../models/FichaPsicologica');
const Paciente = require('../models/Paciente');
require('dotenv').config();

async function limparDuplicatas() {
  try {
    console.log('🔍 Iniciando limpeza de duplicatas...');
    
    // Conectar ao banco de dados
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/clinica_odonto');
    console.log('✅ Conectado ao MongoDB');

    // ============================================
    // 1. LIMPAR DUPLICATAS NA COLEÇÃO DE FICHAS
    // ============================================
    console.log('\n📋 Verificando fichas psicológicas duplicadas...');
    
    // Buscar todas as fichas
    const todasFichas = await FichaPsicologica.find({}).lean();
    console.log(`📊 Total de fichas encontradas: ${todasFichas.length}`);

    // Agrupar por paciente e tipo
    const grupos = {};
    const duplicatasEncontradas = [];

    todasFichas.forEach(ficha => {
      const key = `${ficha.paciente}_${ficha.tipo}`;
      if (!grupos[key]) {
        grupos[key] = [];
      }
      grupos[key].push(ficha);
    });

    // Identificar grupos com mais de uma ficha
    let totalDeletadas = 0;
    
    for (const key in grupos) {
      const grupo = grupos[key];
      if (grupo.length > 1) {
        console.log(`\n⚠️ Grupo ${key} tem ${grupo.length} fichas:`);
        
        // Ordenar por data de criação (mais recente primeiro)
        grupo.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
        
        // Manter a primeira (mais recente), deletar as outras
        const [manter, ...deletar] = grupo;
        
        console.log(`   ✅ Mantendo ficha: ${manter._id} (${new Date(manter.dataCriacao).toLocaleDateString()})`);
        
        for (const ficha of deletar) {
          console.log(`   🗑️ Deletando ficha: ${ficha._id} (${new Date(ficha.dataCriacao).toLocaleDateString()})`);
          
          // Remover referência do paciente
          await Paciente.updateMany(
            { fichasPsicologicas: ficha._id },
            { $pull: { fichasPsicologicas: ficha._id } }
          );
          
          // Deletar a ficha
          await FichaPsicologica.findByIdAndDelete(ficha._id);
          totalDeletadas++;
        }
        duplicatasEncontradas.push(...deletar);
      }
    }

    console.log(`\n✅ Total de fichas deletadas: ${totalDeletadas}`);

    // ============================================
    // 2. VERIFICAR REFERÊNCIAS ÓRFÃS
    // ============================================
    console.log('\n🔍 Verificando referências órfãs nos pacientes...');
    
    const pacientes = await Paciente.find({}).lean();
    let referenciasCorrigidas = 0;

    for (const paciente of pacientes) {
      if (paciente.fichasPsicologicas && paciente.fichasPsicologicas.length > 0) {
        const fichasValidas = [];
        
        for (const fichaId of paciente.fichasPsicologicas) {
          const fichaExiste = await FichaPsicologica.findById(fichaId);
          if (fichaExiste) {
            fichasValidas.push(fichaId);
          } else {
            console.log(`   🗑️ Removendo referência órfã: ${fichaId} do paciente ${paciente.nome}`);
            referenciasCorrigidas++;
          }
        }
        
        if (fichasValidas.length !== paciente.fichasPsicologicas.length) {
          await Paciente.findByIdAndUpdate(paciente._id, {
            fichasPsicologicas: fichasValidas
          });
        }
      }
    }

    console.log(`✅ Referências órfãs removidas: ${referenciasCorrigidas}`);

    // ============================================
    // 3. VERIFICAR HISTÓRICO DOS PACIENTES
    // ============================================
    console.log('\n🔍 Verificando histórico dos pacientes...');
    
    let historicoCorrigido = 0;

    for (const paciente of pacientes) {
      if (paciente.historico && paciente.historico.length > 0) {
        let modificado = false;
        
        for (const atendimento of paciente.historico) {
          if (atendimento.fichasPsicologicas && atendimento.fichasPsicologicas.length > 0) {
            // Remover duplicatas no histórico
            const idsUnicos = [...new Set(atendimento.fichasPsicologicas.map(id => id.toString()))];
            
            // Verificar se as fichas existem
            const idsValidos = [];
            for (const id of idsUnicos) {
              const fichaExiste = await FichaPsicologica.findById(id);
              if (fichaExiste) {
                idsValidos.push(id);
              }
            }
            
            if (idsValidos.length !== atendimento.fichasPsicologicas.length) {
              atendimento.fichasPsicologicas = idsValidos;
              modificado = true;
              historicoCorrigido++;
            }
          }
        }
        
        if (modificado) {
          await Paciente.findByIdAndUpdate(paciente._id, {
            historico: paciente.historico
          });
        }
      }
    }

    console.log(`✅ Histórico corrigido: ${historicoCorrigido} atendimentos`);

    console.log('\n🎉 Limpeza de duplicatas concluída com sucesso!');
    
    // Desconectar do banco
    await mongoose.disconnect();
    console.log('👋 Desconectado do MongoDB');

  } catch (err) {
    console.error('❌ Erro durante a limpeza:', err);
  }
}

// Executar a função
limparDuplicatas();