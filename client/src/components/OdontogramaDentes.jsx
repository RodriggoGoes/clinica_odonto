// src/components/OdontogramaDentes.jsx
import React, { useState } from 'react';
import './OdontogramaDentes.css';

// Mapeamento dos dentes (notação FDI)
const dentesSuperiores = [
  { numero: 18, nome: '18' }, { numero: 17, nome: '17' }, { numero: 16, nome: '16' }, { numero: 15, nome: '15' },
  { numero: 14, nome: '14' }, { numero: 13, nome: '13' }, { numero: 12, nome: '12' }, { numero: 11, nome: '11' },
  { numero: 21, nome: '21' }, { numero: 22, nome: '22' }, { numero: 23, nome: '23' }, { numero: 24, nome: '24' },
  { numero: 25, nome: '25' }, { numero: 26, nome: '26' }, { numero: 27, nome: '27' }, { numero: 28, nome: '28' }
];

const dentesInferiores = [
  { numero: 48, nome: '48' }, { numero: 47, nome: '47' }, { numero: 46, nome: '46' }, { numero: 45, nome: '45' },
  { numero: 44, nome: '44' }, { numero: 43, nome: '43' }, { numero: 42, nome: '42' }, { numero: 41, nome: '41' },
  { numero: 31, nome: '31' }, { numero: 32, nome: '32' }, { numero: 33, nome: '33' }, { numero: 34, nome: '34' },
  { numero: 35, nome: '35' }, { numero: 36, nome: '36' }, { numero: 37, nome: '37' }, { numero: 38, nome: '38' }
];

// Faces dentárias
const faces = [
  { id: 'mesial', nome: 'Mesial' },
  { id: 'distal', nome: 'Distal' },
  { id: 'vestibular', nome: 'Vestibular' },
  { id: 'lingual-palatina', nome: 'Lingual/Palatina' },
  { id: 'oclusal-incisal', nome: 'Oclusal/Incisal' }
];

// Procedimentos para símbolos
const procedimentosSimbolos = [
  { id: 'carie', nome: 'Cárie', simbolo: 'c', cor: '#dc2626' },
  { id: 'restauracao', nome: 'Restauração', simbolo: 'R', cor: '#f59e0b' },
  { id: 'extracao', nome: 'Extração', simbolo: 'X', cor: '#18181b' },
  { id: 'canal', nome: 'Canal', simbolo: 'C', cor: '#8b5cf6' },
  { id: 'coroa', nome: 'Coroa', simbolo: 'O', cor: '#3b82f6' },
  { id: 'limpeza', nome: 'Limpeza', simbolo: 'L', cor: '#10b981' },
  { id: 'outros', nome: 'Outros', simbolo: '?', cor: '#6b7280' }
];

const OdontogramaDentes = ({ value = [], onChange, onSave, onClose }) => {
  const [viewMode, setViewMode] = useState('dentes');
  const [mostrarDeciduos, setMostrarDeciduos] = useState(false);
  const [possuiAparelho, setPossuiAparelho] = useState(false);
  const [possuiContencao, setPossuiContencao] = useState(false);
  const [proteseSuperior, setProteseSuperior] = useState({ total: false, parcial: false });
  const [proteseInferior, setProteseInferior] = useState({ total: false, parcial: false });
  
  const [selectedDente, setSelectedDente] = useState(null);
  const [selectedFace, setSelectedFace] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedProcedimento, setSelectedProcedimento] = useState(null);
  const [selectedSimbolo, setSelectedSimbolo] = useState('');
  const [descricaoOutros, setDescricaoOutros] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [status, setStatus] = useState('nao-tratado');
  
  const [supranumerarios, setSupranumerarios] = useState([]);
  const [showSupranumerarioForm, setShowSupranumerarioForm] = useState(false);
  const [novoSupranumerario, setNovoSupranumerario] = useState('');

  // Processar marcações por dente e face
  const getMarcacoesPorDente = () => {
    const marcacoes = {};
    value.forEach(proc => {
      if (proc.tipo === 'dente' && proc.dente) {
        if (!marcacoes[proc.dente]) {
          marcacoes[proc.dente] = {};
        }
        if (proc.face) {
          marcacoes[proc.dente][proc.face] = proc;
        }
      }
    });
    return marcacoes;
  };

  const marcacoesPorDente = getMarcacoesPorDente();

  // Contar marcações por dente
  const getTotalMarcacoes = (dente) => {
    return marcacoesPorDente[dente] ? Object.keys(marcacoesPorDente[dente]).length : 0;
  };

  // Lidar com clique na face do dente
  const handleFaceClick = (dente, face, event) => {
    event.stopPropagation();
    setSelectedDente(dente);
    setSelectedFace(face);
    
    const marcacaoAtual = marcacoesPorDente[dente]?.[face];
    if (marcacaoAtual) {
      setStatus(marcacaoAtual.status);
      setSelectedProcedimento(marcacaoAtual.procedimento);
      setSelectedSimbolo(marcacaoAtual.simbolo || '');
      setObservacoes(marcacaoAtual.observacoes || '');
      if (marcacaoAtual.procedimento === 'outros') {
        setDescricaoOutros(marcacaoAtual.nomeProcedimento || '');
      }
    } else {
      setStatus('nao-tratado');
      setSelectedProcedimento(null);
      setSelectedSimbolo('');
      setDescricaoOutros('');
      setObservacoes('');
    }
    
    setShowModal(true);
  };

const handleAddProcedimento = () => {
  if (!selectedProcedimento) {
    alert('Selecione um procedimento');
    return;
  }

  if (selectedProcedimento === 'outros' && !descricaoOutros.trim()) {
    alert('Descreva o procedimento para "Outros"');
    return;
  }

  const novosProcedimentos = value.filter(p => 
    !(p.tipo === 'dente' && p.dente === selectedDente && p.face === selectedFace)
  );

  const getNomeProcedimento = () => {
    switch(selectedProcedimento) {
      case 'carie': return 'Cárie';
      case 'restauracao': return 'Restauração';
      case 'extracao': return 'Extração';
      case 'canal': return 'Canal';
      case 'coroa': return 'Coroa';
      case 'limpeza': return 'Limpeza';
      case 'outros': return descricaoOutros;
      default: return '';
    }
  };

  const procedimentoParaSalvar = {  // <-- Nome diferente para evitar conflito
    tipo: 'dente',
    dente: selectedDente,
    dentes: [selectedDente],
    face: selectedFace,
    status: status,
    procedimento: selectedProcedimento,
    simbolo: selectedSimbolo,
    nomeProcedimento: getNomeProcedimento(),
    observacoes: observacoes,
    data: new Date().toISOString()
  };

  console.log('🚀 Salvando procedimento:', procedimentoParaSalvar);

  novosProcedimentos.push(procedimentoParaSalvar);
  onChange(novosProcedimentos);
  
  setShowModal(false);
  setSelectedProcedimento(null);
  setSelectedSimbolo('');
  setDescricaoOutros('');
  setObservacoes('');
};

  const handleRemoveProcedimento = (dente, face) => {
    if (window.confirm(`Remover procedimento do dente ${dente} (face ${face})?`)) {
      const novosProcedimentos = value.filter(p => 
        !(p.tipo === 'dente' && p.dente === dente && p.face === face)
      );
      onChange(novosProcedimentos);
    }
  };

  // Gerenciar dentes supranumerários
  const handleAddSupranumerario = () => {
    if (novoSupranumerario.trim()) {
      const id = Date.now();
      setSupranumerarios([
        ...supranumerarios,
        {
          id: id,
          descricao: novoSupranumerario,
          status: 'nao-tratado'
        }
      ]);
      
      // Adicionar aos procedimentos
      const novosProcedimentos = [...value];
      novosProcedimentos.push({
        tipo: 'supranumerario',
        id: id,
        descricao: novoSupranumerario,
        status: 'nao-tratado',
        data: new Date().toISOString()
      });
      onChange(novosProcedimentos);
      
      setNovoSupranumerario('');
      setShowSupranumerarioForm(false);
    }
  };

  const handleSupranumerarioStatusChange = (id, novoStatus) => {
    setSupranumerarios(supranumerarios.map(s =>
      s.id === id ? { ...s, status: novoStatus } : s
    ));
    
    // Atualizar nos procedimentos
    const novosProcedimentos = value.map(p => {
      if (p.tipo === 'supranumerario' && p.id === id) {
        return { ...p, status: novoStatus };
      }
      return p;
    });
    onChange(novosProcedimentos);
  };

  const handleRemoveSupranumerario = (id) => {
    setSupranumerarios(supranumerarios.filter(s => s.id !== id));
    
    // Remover dos procedimentos
    const novosProcedimentos = value.filter(p => 
      !(p.tipo === 'supranumerario' && p.id === id)
    );
    onChange(novosProcedimentos);
  };

  // Função para salvar a ficha do odontograma
  const handleSaveFicha = () => {
    if (onSave) {
      onSave({
        procedimentos: value,
        supranumerarios: supranumerarios,
        possuiAparelho,
        possuiContencao,
        proteseSuperior,
        proteseInferior
      });
    }
    onClose();
  };

  // Renderizar dente com faces
  const renderDenteComFaces = (dente) => {
    const totalMarcacoes = getTotalMarcacoes(dente.numero);

    return (
      <div key={dente.numero} className="dente-card">
        <span className="dente-numero">{dente.nome}</span>
        <div className="dente">
          {faces.map(face => {
            const marcacao = marcacoesPorDente[dente.numero]?.[face.id];
            return (
              <div
                key={face.id}
                className={`face ${face.id} ${marcacao ? marcacao.status : ''}`}
                onClick={(e) => handleFaceClick(dente.numero, face.id, e)}
                title={`${face.nome} - ${marcacao ? (marcacao.status === 'nao-tratado' ? 'Não tratado' : 'Tratado') : 'Clique para registrar'}`}
              />
            );
          })}
          {totalMarcacoes > 0 && (
            <span className="dente-marcacoes" title={`${totalMarcacoes} face(s) marcada(s)`}>
              {totalMarcacoes}
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="odontograma-container">
      <div className="odontograma-header">
        <h3>🦷 Odontograma</h3>
        <div className="odontograma-tabs">
          <button
            className={`tab-btn ${viewMode === 'dentes' ? 'active' : ''}`}
            onClick={() => setViewMode('dentes')}
          >
            Dentes
          </button>
          <button
            className={`tab-btn ${viewMode === 'arcadas' ? 'active' : ''}`}
            onClick={() => setViewMode('arcadas')}
          >
            Arcadas
          </button>
          <button
            className={`tab-btn ${viewMode === 'outros' ? 'active' : ''}`}
            onClick={() => setViewMode('outros')}
          >
            Outros
          </button>
        </div>
      </div>

      {/* Opções adicionais */}
      <div className="odontograma-opcoes">
        <label className="opcao-checkbox">
          <input
            type="checkbox"
            checked={mostrarDeciduos}
            onChange={(e) => setMostrarDeciduos(e.target.checked)}
          />
          Mostrar dentes decíduos
        </label>
        <label className="opcao-checkbox">
          <input
            type="checkbox"
            checked={possuiAparelho}
            onChange={(e) => setPossuiAparelho(e.target.checked)}
          />
          Possui aparelho
        </label>
        <label className="opcao-checkbox">
          <input
            type="checkbox"
            checked={possuiContencao}
            onChange={(e) => setPossuiContencao(e.target.checked)}
          />
          Possui contenção
        </label>
        <label className="opcao-checkbox">
          <input
            type="checkbox"
            checked={proteseSuperior.total}
            onChange={(e) => setProteseSuperior({ ...proteseSuperior, total: e.target.checked })}
          />
          Prótese total superior
        </label>
        <label className="opcao-checkbox">
          <input
            type="checkbox"
            checked={proteseInferior.total}
            onChange={(e) => setProteseInferior({ ...proteseInferior, total: e.target.checked })}
          />
          Prótese total inferior
        </label>
      </div>

      {/* Instruções */}
      <div className="odontograma-instrucoes">
        <strong>📌 Instruções:</strong> Clique nas faces dos dentes para registrar problemas/condições. 
        1 clique = vermelho (não tratado), 2 cliques = azul (tratado). 
        Use os símbolos para identificar rapidamente cada procedimento.
      </div>

      {/* Legenda */}
      <div className="odontograma-legenda">
        <div className="legenda-grupo">
          <h4>Status</h4>
          <div className="legenda-item">
            <span className="legenda-cor nao-tratado"></span>
            <span>Não tratado (1 clique)</span>
          </div>
          <div className="legenda-item">
            <span className="legenda-cor tratado"></span>
            <span>Tratado (2 cliques)</span>
          </div>
        </div>
        <div className="legenda-grupo">
          <h4>Faces</h4>
          {faces.map(face => (
            <div key={face.id} className="legenda-item">
              <span className="legenda-cor" style={{ background: '#cbd5e1' }}></span>
              <span>{face.nome}</span>
            </div>
          ))}
        </div>
        <div className="legenda-grupo">
          <h4>Símbolos</h4>
          {procedimentosSimbolos.map(proc => (
            <div key={proc.id} className="legenda-item">
              <span className="legenda-cor" style={{ background: proc.cor }}></span>
              <span>{proc.simbolo} - {proc.nome}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Conteúdo baseado na visualização */}
      {viewMode === 'dentes' && (
        <>
          {/* Arcada Superior */}
          <div className="arcada">
            <div className="arcada-header">
              <span className="arcada-indicador">2</span>
              <h4>Arcada Superior</h4>
            </div>
            <div className="dentes-grid">
              {dentesSuperiores.map(dente => renderDenteComFaces(dente))}
            </div>
          </div>

          {/* Arcada Inferior */}
          <div className="arcada">
            <div className="arcada-header">
              <span className="arcada-indicador">1</span>
              <h4>Arcada Inferior</h4>
            </div>
            <div className="dentes-grid">
              {dentesInferiores.map(dente => renderDenteComFaces(dente))}
            </div>
          </div>
        </>
      )}

      {/* Dentes Supranumerários */}
      <div className="supranumerarios-section">
        <h4>Dentes Supranumerários</h4>
        
        {supranumerarios.map(s => (
          <div key={s.id} className="supranumerario-item">
            <div className="supranumerario-info">
              <strong>{s.descricao}</strong>
            </div>
            <div className="supranumerario-status">
              <button
                className={`status-btn nao-tratado ${s.status === 'nao-tratado' ? 'active' : ''}`}
                onClick={() => handleSupranumerarioStatusChange(s.id, 'nao-tratado')}
              >
                Não tratado
              </button>
              <button
                className={`status-btn tratado ${s.status === 'tratado' ? 'active' : ''}`}
                onClick={() => handleSupranumerarioStatusChange(s.id, 'tratado')}
              >
                Tratado
              </button>
            </div>
            <button
              className="btn-remove-supranumerario"
              onClick={() => handleRemoveSupranumerario(s.id)}
            >
              ❌
            </button>
          </div>
        ))}

        {showSupranumerarioForm ? (
          <div className="supranumerario-item" style={{ background: 'white' }}>
            <div className="supranumerario-info">
              <input
                type="text"
                placeholder="Descreva o dente supranumerário"
                value={novoSupranumerario}
                onChange={(e) => setNovoSupranumerario(e.target.value)}
                autoFocus
              />
            </div>
            <button
              className="status-btn nao-tratado active"
              onClick={handleAddSupranumerario}
            >
              Adicionar
            </button>
            <button
              className="btn-remove-supranumerario"
              onClick={() => setShowSupranumerarioForm(false)}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            className="btn-add-supranumerario"
            onClick={() => setShowSupranumerarioForm(true)}
          >
            + Adicionar procedimentos em dentes supranumerários
          </button>
        )}
      </div>

      {/* Lista de procedimentos registrados */}
      {value.length > 0 && (
        <div className="procedimentos-lista">
          <h4>Procedimentos Registrados</h4>
          {value.map((proc, idx) => {
            if (proc.tipo === 'dente') {
              const faceNome = faces.find(f => f.id === proc.face)?.nome || proc.face;
              return (
                <div key={idx} className="procedimento-item">
                  <div className="procedimento-info">
                    <span className="procedimento-dente">Dente {proc.dente}</span>
                    <span className="procedimento-face-badge">{faceNome}</span>
                    <span className={`procedimento-status-badge ${proc.status}`}>
                      {proc.status === 'nao-tratado' ? 'Não tratado' : 'Tratado'}
                    </span>
                    <span className="procedimento-simbolo" style={{ fontWeight: 'bold' }}>
                      {proc.simbolo || '•'}
                    </span>
                    <span className="procedimento-descricao">{proc.nomeProcedimento}</span>
                    {proc.observacoes && (
                      <span className="procedimento-obs" title={proc.observacoes}>
                        📝 {proc.observacoes.length > 30 
                          ? proc.observacoes.substring(0, 30) + '...' 
                          : proc.observacoes}
                      </span>
                    )}
                  </div>
                  <button
                    className="btn-remove-procedimento"
                    onClick={() => handleRemoveProcedimento(proc.dente, proc.face)}
                    title="Remover procedimento"
                  >
                    ❌
                  </button>
                </div>
              );
            }
            return null;
          })}
        </div>
      )}

      {/* Botões de ação */}
      <div className="form-actions" style={{ marginTop: '30px' }}>
        <button 
          className="btn-primary" 
          onClick={handleSaveFicha}
        >
          💾 Salvar Ficha do Odontograma
        </button>
        <button 
          className="btn-secondary" 
          onClick={onClose}
        >
          ↩️ Voltar
        </button>
      </div>

      {/* Modal de procedimento */}
      {showModal && selectedDente && selectedFace && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Registrar Procedimento</h3>
            
            <div className="dente-selecionado">
              <span className="numero">Dente {selectedDente}</span>
              <span className="face">Face: {faces.find(f => f.id === selectedFace)?.nome}</span>
            </div>

            <h4>Status:</h4>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <button
                className={`status-btn nao-tratado ${status === 'nao-tratado' ? 'active' : ''}`}
                onClick={() => setStatus('nao-tratado')}
              >
                Não tratado (vermelho)
              </button>
              <button
                className={`status-btn tratado ${status === 'tratado' ? 'active' : ''}`}
                onClick={() => setStatus('tratado')}
              >
                Tratado (azul)
              </button>
            </div>

            <h4>Procedimento:</h4>
            <div className="procedimentos-simbolos">
              {procedimentosSimbolos.map(proc => (
                <div 
                  key={proc.id}
                  className={`procedimento-simbolo-item ${selectedProcedimento === proc.id ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedProcedimento(proc.id);
                    setSelectedSimbolo(proc.simbolo);
                    if (proc.id !== 'outros') setDescricaoOutros('');
                  }}
                >
                  <span className={`simbolo-icon ${proc.id}`}>{proc.simbolo}</span>
                  <span className="simbolo-nome">{proc.nome}</span>
                </div>
              ))}
            </div>

            {/* Campo para descrição quando "Outros" for selecionado */}
            {selectedProcedimento === 'outros' && (
              <div className="observacoes-group" style={{ marginTop: '15px' }}>
                <label htmlFor="descricao-outros">Descreva o procedimento:</label>
                <input
                  type="text"
                  id="descricao-outros"
                  value={descricaoOutros}
                  onChange={(e) => setDescricaoOutros(e.target.value)}
                  placeholder="Ex: Aplicação de flúor, Selante, etc."
                  className="form-control"
                />
              </div>
            )}

            <div className="observacoes-group">
              <label htmlFor="observacoes">Observações (opcional):</label>
              <textarea
                id="observacoes"
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Digite observações sobre este procedimento..."
              />
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={handleAddProcedimento}>
                OK
              </button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OdontogramaDentes;