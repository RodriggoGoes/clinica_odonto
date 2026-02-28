import React, { useState } from 'react';
import './BaixaPagamentoModal.css';

const BaixaPagamentoModal = ({ lancamento, onClose, onConfirm }) => {
  const [valor, setValor] = useState(lancamento.saldoDevedor || lancamento.valorLiquido);
  const [formaPagamento, setFormaPagamento] = useState('dinheiro');
  const [observacao, setObservacao] = useState('');
  const [parcelas, setParcelas] = useState(1);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      valor: parseFloat(valor),
      formaPagamento,
      observacao,
      parcelas: formaPagamento === 'cartao_credito' ? parcelas : 1
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content baixa-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>💰 Baixar Pagamento</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="info-lancamento">
              <p><strong>Paciente:</strong> {lancamento.paciente?.nome}</p>
              <p><strong>Descrição:</strong> {lancamento.descricao}</p>
              <p><strong>Valor total:</strong> R$ {lancamento.valorLiquido.toFixed(2)}</p>
              {lancamento.saldoDevedor > 0 && (
                <p><strong>Saldo devedor:</strong> R$ {lancamento.saldoDevedor.toFixed(2)}</p>
              )}
            </div>

            <div className="form-group">
              <label>Valor do pagamento *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={lancamento.saldoDevedor || lancamento.valorLiquido}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Forma de pagamento *</label>
              <select 
                value={formaPagamento} 
                onChange={(e) => setFormaPagamento(e.target.value)}
                required
              >
                <option value="dinheiro">💵 Dinheiro</option>
                <option value="cartao_credito">💳 Cartão de Crédito</option>
                <option value="cartao_debito">💳 Cartão de Débito</option>
                <option value="pix">📱 PIX</option>
                <option value="transferencia">🏦 Transferência</option>
                <option value="boleto">📄 Boleto</option>
              </select>
            </div>

            {formaPagamento === 'cartao_credito' && (
              <div className="form-group">
                <label>Número de parcelas</label>
                <select value={parcelas} onChange={(e) => setParcelas(parseInt(e.target.value))}>
                  {[1,2,3,4,5,6,7,8,9,10,11,12].map(num => (
                    <option key={num} value={num}>{num}x</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Observações</label>
              <textarea
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Observações sobre o pagamento..."
                rows="3"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="submit" className="btn-primary">
              Confirmar Pagamento
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BaixaPagamentoModal;