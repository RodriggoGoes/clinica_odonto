import React, { useEffect, useState } from 'react';
import api from '../services/api';

const HistoricoList = ({ pacienteId }) => {
  const [historico, setHistorico] = useState([]);

  useEffect(() => {
    api.get(`/pacientes/${pacienteId}/historico`).then((response) => {
      setHistorico(response.data.historico);
    });
  }, [pacienteId]);

  return (
    <div>
      <h2>Histórico de Atendimento</h2>
      <ul>
        {historico.map((item, index) => (
          <li key={index}>
            {item.data} - {item.descricao} ({item.dentista})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HistoricoList;