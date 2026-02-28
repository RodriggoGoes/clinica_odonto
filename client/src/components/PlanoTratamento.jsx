import React, { useState, useEffect } from 'react';
import './PlanoTratamento.css';

const PlanoTratamento = ({ value, onChange }) => {
  const [planoTratamento, setPlanoTratamento] = useState(value || []);
  const [novoTratamento, setNovoTratamento] = useState({
    tratamentoSugerido: '',
    dente: '',
    valor: '',
    quantidade: 1,
    descricaoOutros: '',
  });

  // Lista de dentes para o <select>
  const dentesDisponiveis = [
    ...[18, 17, 16, 15, 14, 13, 12, 11],
    ...[21, 22, 23, 24, 25, 26, 27, 28],
    ...[31, 32, 33, 34, 35, 36, 37, 38],
    ...[48, 47, 46, 45, 44, 43, 42, 41],
  ].sort((a, b) => a - b);

  // Lista de tratamentos predefinidos
  const tratamentos = ['Limpeza', 'Obturação', 'Extração', 'Canal', 'Implante', 'Clareamento', 'Outros'];

  useEffect(() => {
    setPlanoTratamento(value || []);
  }, [value]);

  const handleNovoTratamentoChange = (e) => {
    const { name, value } = e.target;
    if (name === 'tratamentoSugerido' && value !== 'Outros') {
      setNovoTratamento({ ...novoTratamento, [name]: value, descricaoOutros: '' });
    } else {
      setNovoTratamento({ ...novoTratamento, [name]: value });
    }
  };

  const adicionarTratamento = () => {
    let tratamentoSugeridoFinal = novoTratamento.tratamentoSugerido;
    if (novoTratamento.tratamentoSugerido === 'Outros') {
      if (!novoTratamento.descricaoOutros.trim()) {
        alert('Por favor, forneça a descrição para "Outros".');
        return;
      }
      tratamentoSugeridoFinal = novoTratamento.descricaoOutros;
    }
    // Validação: dente é opcional para "Outros"
    if (!tratamentoSugeridoFinal || !novoTratamento.valor || !novoTratamento.quantidade) {
      alert('Preencha todos os campos obrigatórios do plano de tratamento.');
      return;
    }
    if (novoTratamento.tratamentoSugerido !== 'Outros' && !novoTratamento.dente) {
      alert('Por favor, selecione um dente para o tratamento.');
      return;
    }
    const valor = parseFloat(novoTratamento.valor);
    const quantidade = parseInt(novoTratamento.quantidade);
    const valorTotal = valor * quantidade;
    const tratamento = {
      tratamentoSugerido: tratamentoSugeridoFinal,
      dente: String(novoTratamento.dente || ''),
      valor,
      quantidade,
      valorTotal,
    };
    const novoPlano = [...planoTratamento, tratamento];
    setPlanoTratamento(novoPlano);
    setNovoTratamento({ tratamentoSugerido: '', dente: '', valor: '', quantidade: 1, descricaoOutros: '' });
    onChange({ planoTratamento: novoPlano });
  };

  const removerTratamento = (index) => {
    const novoPlano = planoTratamento.filter((_, i) => i !== index);
    setPlanoTratamento(novoPlano);
    onChange({ planoTratamento: novoPlano });
  };

  return (
    <div className="PlanoTratamento">
      <h3>Plano de Tratamento</h3>
      <div className="novo-tratamento">
        <select
          name="tratamentoSugerido"
          value={novoTratamento.tratamentoSugerido}
          onChange={handleNovoTratamentoChange}
        >
          <option value="">Selecione o Tratamento</option>
          {tratamentos.map((tratamento) => (
            <option key={tratamento} value={tratamento}>
              {tratamento}
            </option>
          ))}
        </select>
        {/* Campo de descrição para "Outros" */}
        <input
          type="text"
          name="descricaoOutros"
          placeholder="Descrição do Tratamento"
          value={novoTratamento.descricaoOutros}
          onChange={handleNovoTratamentoChange}
          className={novoTratamento.tratamentoSugerido === 'Outros' ? 'visible' : ''}
        />
        <select
          name="dente"
          value={novoTratamento.dente}
          onChange={handleNovoTratamentoChange}
          disabled={novoTratamento.tratamentoSugerido === 'Outros'}
        >
          <option value="">
            {novoTratamento.tratamentoSugerido === 'Outros'
              ? 'Selecione o Dente (opcional)'
              : 'Selecione o Dente'}
          </option>
          {dentesDisponiveis.map((tooth) => (
            <option key={tooth} value={tooth}>
              {tooth}
            </option>
          ))}
        </select>
        <input
          type="number"
          name="valor"
          placeholder="Valor (R$)"
          value={novoTratamento.valor}
          onChange={handleNovoTratamentoChange}
          min="0"
          step="0.01"
        />
        <input
          type="number"
          name="quantidade"
          placeholder="Quantidade"
          value={novoTratamento.quantidade}
          onChange={handleNovoTratamentoChange}
          min="1"
        />
        <button type="button" onClick={adicionarTratamento}>Adicionar</button>
      </div>
      {planoTratamento.length > 0 && (
        <table className="tratamento-tabela">
          <thead>
            <tr>
              <th>Tratamento</th>
              <th>Dente</th>
              <th>Valor (R$)</th>
              <th>Quantidade</th>
              <th>Valor Total (R$)</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {planoTratamento.map((tratamento, index) => (
              <tr key={index}>
                <td>{tratamento.tratamentoSugerido}</td>
                <td>{tratamento.dente || 'Nenhum'}</td>
                <td>{tratamento.valor.toFixed(2)}</td>
                <td>{tratamento.quantidade}</td>
                <td>{tratamento.valorTotal.toFixed(2)}</td>
                <td>
                  <button type="button" onClick={() => removerTratamento(index)}>
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PlanoTratamento;