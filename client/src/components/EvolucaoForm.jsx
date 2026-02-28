import React, { useState } from 'react';
import api from '../services/api';
import './EvolucaoForm.css';

const EvolucaoForm = ({ pacienteId, onSuccess }) => {
  const [formData, setFormData] = useState({
    dataAtendimento: new Date().toISOString().split('T')[0],
    hora: new Date().toTimeString().slice(0, 5),
    sessao: '',
    evolucao: '',
    psicologo: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.sessao) {
      errors.push('Número da sessão é obrigatório');
    }
    if (!formData.evolucao) {
      errors.push('Evolução é obrigatória');
    }
    if (!formData.psicologo) {
      errors.push('Psicólogo é obrigatório');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const dataToSend = {
        pacienteId,
        tipo: 'Evolucao',
        psicologa: localStorage.getItem('userEmail') || formData.psicologo,
        data: new Date().toISOString(),
        evolucao: {
          dataAtendimento: new Date(formData.dataAtendimento).toISOString(),
          hora: formData.hora,
          sessao: parseInt(formData.sessao) || 0,
          evolucao: formData.evolucao,
          psicologo: formData.psicologo,
        }
      };

      console.log('📤 Enviando ficha de evolução:', JSON.stringify(dataToSend, null, 2));

      const response = await api.post('/fichasPsicologicas', dataToSend);
      
      console.log('✅ Ficha criada:', response.data);
      setSuccess('✅ Ficha de evolução criada com sucesso!');
      
      if (onSuccess) {
        onSuccess({
          evolucao: dataToSend.evolucao
        });
      }
      
      setFormData({
        dataAtendimento: new Date().toISOString().split('T')[0],
        hora: new Date().toTimeString().slice(0, 5),
        sessao: '',
        evolucao: '',
        psicologo: '',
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
    <div className="EvolucaoForm">
      <h2>📈 Ficha de Evolução</h2>
      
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
          <h3>📅 Dados do Atendimento</h3>
          
          <div className="form-row">
            <div className="form-group">
              <label>Data do Atendimento:</label>
              <input
                type="date"
                name="dataAtendimento"
                value={formData.dataAtendimento}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Hora:</label>
              <input
                type="time"
                name="hora"
                value={formData.hora}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Sessão nº:</label>
            <input
              type="number"
              name="sessao"
              value={formData.sessao}
              onChange={handleChange}
              required
              disabled={loading}
              min="1"
              placeholder="Número da sessão"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>📝 Evolução do Paciente</h3>
          <textarea
            name="evolucao"
            value={formData.evolucao}
            onChange={handleChange}
            required
            rows="6"
            disabled={loading}
            placeholder="Descreva detalhadamente a evolução do paciente nesta sessão..."
          />
        </div>

        <div className="form-section">
          <h3>👤 Psicólogo Responsável</h3>
          <div className="form-group">
            <input
              type="text"
              name="psicologo"
              value={formData.psicologo}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Nome do psicólogo"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Salvando...' : '💾 Salvar Evolução'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EvolucaoForm;