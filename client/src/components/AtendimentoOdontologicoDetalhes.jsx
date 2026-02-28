import React from 'react';
import './AtendimentoOdontologicoDetalhes.css';

const AtendimentoOdontologicoDetalhes = ({ atendimento, onClose }) => {
  if (!atendimento) return null;

  const formatarData = (dataISO) => {
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Função para extrair procedimentos de qualquer formato
  const extrairProcedimentos = () => {
    const procedimentos = [];
    
    if (!atendimento.odontograma) return procedimentos;
    
    const odontograma = atendimento.odontograma;
    
    // Verificar se tem procedimentos como array
    if (odontograma.procedimentos && Array.isArray(odontograma.procedimentos)) {
      odontograma.procedimentos.forEach(proc => {
        // Se for um objeto válido
        if (proc && typeof proc === 'object') {
          // Caso 1: Tem dente individual
          if (proc.dente) {
            procedimentos.push({
              dente: proc.dente,
              procedimento: proc.procedimento || 'Procedimento',
              nomeProcedimento: proc.nomeProcedimento || proc.procedimento,
              status: proc.status || 'nao-tratado',
              face: proc.face || 'Não especificada',
              observacoes: proc.observacoes || '',
              simbolo: proc.simbolo || getSimbolo(proc.procedimento),
              data: proc.data
            });
          }
          // Caso 2: Tem array de dentes
          else if (proc.dentes && Array.isArray(proc.dentes)) {
            proc.dentes.forEach(dente => {
              procedimentos.push({
                dente: dente,
                procedimento: proc.procedimento || 'Procedimento',
                nomeProcedimento: proc.nomeProcedimento || proc.procedimento,
                status: proc.status || 'nao-tratado',
                face: proc.face || 'Não especificada',
                observacoes: proc.observacoes || '',
                simbolo: proc.simbolo || getSimbolo(proc.procedimento),
                data: proc.data
              });
            });
          }
          // Caso 3: Objeto solto (como no seu exemplo)
          else {
            // Tenta extrair dados diretamente do objeto
            const dente = proc.dente || (proc.dentes && proc.dentes[0]) || 'Não especificado';
            procedimentos.push({
              dente: dente,
              procedimento: proc.procedimento || 'Procedimento',
              nomeProcedimento: proc.nomeProcedimento || proc.procedimento,
              status: proc.status || 'nao-tratado',
              face: proc.face || 'Não especificada',
              observacoes: proc.observacoes || '',
              simbolo: proc.simbolo || getSimbolo(proc.procedimento),
              data: proc.data
            });
          }
        }
      });
    }
    
    // Também verificar se há propriedades soltas no odontograma (como no seu exemplo)
    if (odontograma.dente || odontograma.procedimento) {
      procedimentos.push({
        dente: odontograma.dente || 'Não especificado',
        procedimento: odontograma.procedimento || 'Procedimento',
        nomeProcedimento: odontograma.nomeProcedimento || odontograma.procedimento,
        status: odontograma.status || 'nao-tratado',
        face: odontograma.face || 'Não especificada',
        observacoes: odontograma.observacoes || '',
        simbolo: odontograma.simbolo || getSimbolo(odontograma.procedimento),
        data: odontograma.data
      });
    }
    
    console.log('Procedimentos extraídos:', procedimentos);
    return procedimentos;
  };

  const getSimbolo = (procedimentoId) => {
    if (!procedimentoId) return '•';
    const proc = procedimentoId.toString().toLowerCase();
    if (proc.includes('carie') || proc === 'carie') return 'c';
    if (proc.includes('restauracao') || proc === 'restauracao') return 'R';
    if (proc.includes('extracao') || proc === 'extracao') return 'X';
    if (proc.includes('canal') || proc === 'canal') return 'C';
    if (proc.includes('coroa') || proc === 'coroa') return 'O';
    if (proc.includes('limpeza') || proc === 'limpeza') return 'L';
    return '?';
  };

  const getCor = (simbolo) => {
    switch(simbolo) {
      case 'c': return '#dc2626';
      case 'R': return '#f59e0b';
      case 'X': return '#18181b';
      case 'C': return '#8b5cf6';
      case 'O': return '#3b82f6';
      case 'L': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getNomeFace = (faceId) => {
    const faces = {
      'mesial': 'Mesial',
      'distal': 'Distal',
      'vestibular': 'Vestibular',
      'lingual-palatina': 'Lingual/Palatina',
      'oclusal-incisal': 'Oclusal/Incisal'
    };
    return faces[faceId] || faceId || 'Não especificada';
  };

  const procedimentos = extrairProcedimentos();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content atendimento-odontologico-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🦷 Atendimento Odontológico</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="modal-body">
          {/* Informações Básicas */}
          <div className="info-card">
            <h3>
              <span className="info-icon">📅</span>
              Informações do Atendimento
            </h3>
            <div className="info-grid">
              <div className="info-row">
                <span className="info-label">Data/Hora:</span>
                <span className="info-value">{formatarData(atendimento.data)}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Dentista:</span>
                <span className="info-value">{atendimento.dentista || 'Não informado'}</span>
              </div>
              <div className="info-row full-width">
                <span className="info-label">Descrição:</span>
                <p className="info-text">{atendimento.descricao || 'Não informado'}</p>
              </div>
            </div>
          </div>

          {/* Procedimentos Realizados */}
          {procedimentos.length > 0 ? (
            <div className="odontograma-card">
              <h3>
                <span className="info-icon">🦷</span>
                Procedimentos Realizados
              </h3>
              
              <div className="procedimentos-lista">
                {procedimentos.map((proc, index) => (
                  <div key={index} className="procedimento-item">
                    <div className="procedimento-simbolo" style={{
                      backgroundColor: getCor(proc.simbolo)
                    }}>
                      {proc.simbolo}
                    </div>
                    <div className="procedimento-info">
                      <div className="procedimento-header">
                        <strong>Dente {proc.dente}</strong>
                        <span className="face-badge">{getNomeFace(proc.face)}</span>
                        <span className={`status-badge ${proc.status}`}>
                          {proc.status === 'nao-tratado' ? 'Não tratado' : 'Tratado'}
                        </span>
                      </div>
                      <div className="procedimento-nome">
                        {proc.nomeProcedimento}
                      </div>
                      {proc.observacoes && (
                        <div className="procedimento-obs">
                          <span className="obs-label">Observações:</span>
                          <p>{proc.observacoes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="odontograma-card">
              <h3>
                <span className="info-icon">🦷</span>
                Procedimentos Realizados
              </h3>
              <p className="empty-message">Nenhum procedimento registrado neste atendimento.</p>
            </div>
          )}
        </div>
        
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default AtendimentoOdontologicoDetalhes;