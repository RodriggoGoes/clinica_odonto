import React, { useState } from 'react';
import api from '../services/api';
import './FichaSinteseForm.css';

const FichaSinteseForm = ({ pacienteId, onSuccess }) => {
  const [formData, setFormData] = useState({
    dataTriagem: new Date().toISOString().split('T')[0],
    realizadaPor: '',
    dadosProcesso: {
      totalSessoes: '',
      faltasPaciente: '',
      inicioAtendimento: new Date().toISOString().split('T')[0],
      terminoAtendimento: '',
      atendidoPor: '',
      supervisor: '',
    },
    queixaCliente: '',
    sinteseTrabalho: '',
    encaminharOutroServico: '',
    continuarTratamento: 'Sim',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e, section, subsection) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev };
      if (subsection) {
        newData[section][subsection][name] = value;
      } else if (section) {
        newData[section][name] = value;
      } else {
        newData[name] = value;
      }
      return newData;
    });
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.realizadaPor) {
      errors.push('Realizada por é obrigatório');
    }
    if (!formData.dadosProcesso.totalSessoes) {
      errors.push('Total de sessões é obrigatório');
    }
    if (!formData.dadosProcesso.faltasPaciente) {
      errors.push('Faltas do paciente é obrigatório');
    }
    if (!formData.dadosProcesso.atendidoPor) {
      errors.push('Atendido por é obrigatório');
    }
    if (!formData.queixaCliente) {
      errors.push('Queixa do cliente é obrigatória');
    }
    if (!formData.sinteseTrabalho) {
      errors.push('Síntese do trabalho é obrigatória');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validação
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Preparar dados no formato correto para o backend
      const dataToSend = {
        pacienteId,
        tipo: 'FichaSintese',
        psicologa: localStorage.getItem('userEmail') || 'Psicóloga não informada',
        data: new Date().toISOString(),
        fichaSintese: {
          dataTriagem: new Date(formData.dataTriagem).toISOString(),
          realizadaPor: formData.realizadaPor,
          dadosProcesso: {
            totalSessoes: parseInt(formData.dadosProcesso.totalSessoes) || 0,
            faltasPaciente: parseInt(formData.dadosProcesso.faltasPaciente) || 0,
            inicioAtendimento: new Date(formData.dadosProcesso.inicioAtendimento).toISOString(),
            terminoAtendimento: formData.dadosProcesso.terminoAtendimento 
              ? new Date(formData.dadosProcesso.terminoAtendimento).toISOString() 
              : undefined,
            atendidoPor: formData.dadosProcesso.atendidoPor,
            supervisor: formData.dadosProcesso.supervisor || '',
          },
          queixaCliente: formData.queixaCliente,
          sinteseTrabalho: formData.sinteseTrabalho,
          encaminharOutroServico: formData.encaminharOutroServico || '',
          continuarTratamento: formData.continuarTratamento,
        }
      };

      console.log('📤 Enviando ficha síntese:', JSON.stringify(dataToSend, null, 2));

      const response = await api.post('/fichasPsicologicas', dataToSend);
      
      console.log('✅ Ficha criada:', response.data);
      setSuccess('✅ Ficha síntese criada com sucesso!');
      
      // Chamar callback de sucesso com os dados no formato correto
      if (onSuccess) {
        onSuccess({
          fichaSintese: dataToSend.fichaSintese
        });
      }
      
      // Limpar formulário
      setFormData({
        dataTriagem: new Date().toISOString().split('T')[0],
        realizadaPor: '',
        dadosProcesso: {
          totalSessoes: '',
          faltasPaciente: '',
          inicioAtendimento: new Date().toISOString().split('T')[0],
          terminoAtendimento: '',
          atendidoPor: '',
          supervisor: '',
        },
        queixaCliente: '',
        sinteseTrabalho: '',
        encaminharOutroServico: '',
        continuarTratamento: 'Sim',
      });
      
    } catch (err) {
      console.error('❌ Erro ao criar ficha:', err);
      
      let errorMessage = 'Erro ao criar ficha.';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(`❌ ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="FichaSinteseForm">
      <h2>📋 Ficha Síntese</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>Salvando ficha...</p>
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>📅 Dados da Triagem</h3>
          
          <div className="form-group">
            <label>Data da Triagem:</label>
            <input
              type="date"
              name="dataTriagem"
              value={formData.dataTriagem}
              onChange={(e) => handleChange(e)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Realizada por:</label>
            <input
              type="text"
              name="realizadaPor"
              value={formData.realizadaPor}
              onChange={(e) => handleChange(e)}
              required
              disabled={loading}
              placeholder="Nome do profissional que realizou a triagem"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>📊 Dados do Processo</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Total de Sessões:</label>
              <input
                type="number"
                name="totalSessoes"
                value={formData.dadosProcesso.totalSessoes}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                required
                disabled={loading}
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Faltas do Paciente:</label>
              <input
                type="number"
                name="faltasPaciente"
                value={formData.dadosProcesso.faltasPaciente}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                required
                disabled={loading}
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Início do Atendimento:</label>
              <input
                type="date"
                name="inicioAtendimento"
                value={formData.dadosProcesso.inicioAtendimento}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Término do Atendimento:</label>
              <input
                type="date"
                name="terminoAtendimento"
                value={formData.dadosProcesso.terminoAtendimento}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Atendido por:</label>
              <input
                type="text"
                name="atendidoPor"
                value={formData.dadosProcesso.atendidoPor}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                required
                disabled={loading}
                placeholder="Nome do profissional que atendeu"
              />
            </div>

            <div className="form-group">
              <label>Supervisor:</label>
              <input
                type="text"
                name="supervisor"
                value={formData.dadosProcesso.supervisor}
                onChange={(e) => handleChange(e, 'dadosProcesso')}
                disabled={loading}
                placeholder="Nome do supervisor (opcional)"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>💬 Queixa do Cliente</h3>
          <textarea
            name="queixaCliente"
            value={formData.queixaCliente}
            onChange={(e) => handleChange(e)}
            required
            rows="5"
            disabled={loading}
            placeholder="Descreva detalhadamente a queixa apresentada pelo cliente..."
          />
        </div>

        <div className="form-section">
          <h3>📝 Síntese do Trabalho Realizado</h3>
          <textarea
            name="sinteseTrabalho"
            value={formData.sinteseTrabalho}
            onChange={(e) => handleChange(e)}
            required
            rows="5"
            disabled={loading}
            placeholder="Descreva o trabalho realizado durante o processo terapêutico..."
          />
        </div>

        <div className="form-section">
          <h3>🔄 Encaminhar para Outro Serviço</h3>
          <textarea
            name="encaminharOutroServico"
            value={formData.encaminharOutroServico}
            onChange={(e) => handleChange(e)}
            rows="3"
            disabled={loading}
            placeholder="Caso necessário, descreva o encaminhamento para outro serviço..."
          />
        </div>

        <div className="form-section">
          <h3>✅ Continuar Tratamento</h3>
          <select
            name="continuarTratamento"
            value={formData.continuarTratamento}
            onChange={(e) => handleChange(e)}
            required
            disabled={loading}
          >
            <option value="Sim">Sim</option>
            <option value="Não">Não</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Salvando...' : '💾 Salvar Ficha Síntese'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FichaSinteseForm;