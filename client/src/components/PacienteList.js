import React, { useEffect, useState } from 'react';
import api from '../services/api';

const PacienteList = () => {
  const [pacientes, setPacientes] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/pacientes')
      .then((response) => setPacientes(response.data))
      .catch((error) => {
        console.error('Erro ao buscar pacientes:', error);
        setError('Não foi possível carregar a lista de pacientes.');
      });
  }, []);

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div>
      <h2>Pacientes</h2>
      <ul>
        {pacientes.map((paciente) => (
          <li key={paciente._id}>
            {paciente.nome} - {paciente.cpf}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PacienteList;