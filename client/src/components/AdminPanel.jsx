import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminPanel = () => {
  // States para listagem de usuários
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // States para edição
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ nome: '', email: '', role: '' });
  
  // States para novo usuário
  const [showNewUserForm, setShowNewUserForm] = useState(false);
  const [newUser, setNewUser] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'recepcionista'
  });
  const [newUserLoading, setNewUserLoading] = useState(false);
  const [newUserSuccess, setNewUserSuccess] = useState(null);
  const [newUserError, setNewUserError] = useState(null);

  useEffect(() => {
    fetchUsuarios();
  }, []);

  // ========== LISTAGEM ==========
  const fetchUsuarios = async () => {
    try {
      setLoading(true);
      const response = await api.get('/usuarios');
      setUsuarios(response.data);
      setError(null);
    } catch (err) {
      console.error('Erro ao buscar usuários:', err);
      setError('Erro ao carregar usuários.');
    } finally {
      setLoading(false);
    }
  };

  // ========== NOVO USUÁRIO ==========
  const handleNewUserChange = (e) => {
    setNewUser({ ...newUser, [e.target.name]: e.target.value });
    setNewUserError(null);
  };

  const handleNewUserSubmit = async (e) => {
    e.preventDefault();
    setNewUserLoading(true);
    setNewUserError(null);
    setNewUserSuccess(null);

    // Validações
    if (newUser.senha.length < 6) {
      setNewUserError('A senha deve ter pelo menos 6 caracteres.');
      setNewUserLoading(false);
      return;
    }

    try {
      await api.post('/usuarios/register', newUser);
      setNewUserSuccess('Usuário cadastrado com sucesso!');
      setNewUser({ nome: '', email: '', senha: '', role: 'recepcionista' });
      fetchUsuarios(); // Recarrega a lista
      
      // Limpa mensagem após 3 segundos
      setTimeout(() => {
        setNewUserSuccess(null);
      }, 3000);
    } catch (err) {
      console.error('Erro ao criar usuário:', err);
      setNewUserError(err.response?.data?.message || 'Erro ao criar usuário.');
    } finally {
      setNewUserLoading(false);
    }
  };

  // ========== EDIÇÃO ==========
  const handleEdit = (usuario) => {
    setEditingUser(usuario._id);
    setEditForm({
      nome: usuario.nome || '',
      email: usuario.email,
      role: usuario.role
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/usuarios/${id}`, editForm);
      setEditingUser(null);
      fetchUsuarios();
      setError(null);
    } catch (err) {
      console.error('Erro ao atualizar usuário:', err);
      setError('Erro ao atualizar usuário.');
    }
  };

  // ========== EXCLUSÃO ==========
  const handleDelete = async (id, email) => {
    if (window.confirm(`Tem certeza que deseja excluir o usuário ${email}?`)) {
      try {
        await api.delete(`/usuarios/${id}`);
        fetchUsuarios();
        setError(null);
      } catch (err) {
        console.error('Erro ao excluir usuário:', err);
        setError('Erro ao excluir usuário.');
      }
    }
  };

  // ========== UTILITIES ==========
  const getRoleBadgeClass = (role) => {
    switch(role?.toLowerCase()) {
      case 'admin': return 'role-badge role-admin';
      case 'dentista': return 'role-badge role-dentista';
      case 'psicologa': return 'role-badge role-psicologa';
      case 'recepcionista': return 'role-badge role-recepcionista';
      default: return 'role-badge';
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      {/* Card de Estatísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total de Usuários</h3>
          <p>{usuarios.length}</p>
        </div>
        <div className="stat-card">
          <h3>Administradores</h3>
          <p>{usuarios.filter(u => u.role === 'admin').length}</p>
        </div>
        <div className="stat-card">
          <h3>Dentistas</h3>
          <p>{usuarios.filter(u => u.role === 'dentista').length}</p>
        </div>
        <div className="stat-card">
          <h3>Recepcionistas</h3>
          <p>{usuarios.filter(u => u.role === 'recepcionista').length}</p>
        </div>
      </div>

      {/* Card de Novo Usuário */}
      <div className="card">
        <div className="card-header">
          <h2>➕ Cadastrar Novo Usuário</h2>
          <button 
            className="btn-primary"
            style={{ width: 'auto' }}
            onClick={() => setShowNewUserForm(!showNewUserForm)}
          >
            {showNewUserForm ? 'Ocultar Formulário' : 'Mostrar Formulário'}
          </button>
        </div>

        {showNewUserForm && (
          <>
            {newUserError && <div className="error-message">{newUserError}</div>}
            {newUserSuccess && <div className="success-message">{newUserSuccess}</div>}
            
            <form onSubmit={handleNewUserSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Nome completo</label>
                  <input
                    type="text"
                    name="nome"
                    placeholder="Digite o nome"
                    value={newUser.nome}
                    onChange={handleNewUserChange}
                    required
                    disabled={newUserLoading}
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Digite o email"
                    value={newUser.email}
                    onChange={handleNewUserChange}
                    required
                    disabled={newUserLoading}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Senha</label>
                  <input
                    type="password"
                    name="senha"
                    placeholder="Mínimo 6 caracteres"
                    value={newUser.senha}
                    onChange={handleNewUserChange}
                    required
                    minLength="6"
                    disabled={newUserLoading}
                  />
                </div>

                <div className="form-group">
                  <label>Papel</label>
                  <select
                    name="role"
                    value={newUser.role}
                    onChange={handleNewUserChange}
                    required
                    disabled={newUserLoading}
                  >
                    <option value="recepcionista">Recepcionista</option>
                    <option value="dentista">Dentista</option>
                    <option value="psicologa">Psicóloga</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary"
                disabled={newUserLoading}
              >
                {newUserLoading ? 'Cadastrando...' : 'Cadastrar Usuário'}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Card de Listagem de Usuários */}
      <div className="card">
        <div className="card-header">
          <h2>👥 Usuários Cadastrados</h2>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Papel</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => (
                <tr key={usuario._id}>
                  <td>
                    {editingUser === usuario._id ? (
                      <input
                        type="text"
                        name="nome"
                        value={editForm.nome}
                        onChange={handleEditChange}
                        className="edit-input"
                      />
                    ) : (
                      usuario.nome || '—'
                    )}
                  </td>
                  <td>
                    {editingUser === usuario._id ? (
                      <input
                        type="email"
                        name="email"
                        value={editForm.email}
                        onChange={handleEditChange}
                        className="edit-input"
                      />
                    ) : (
                      usuario.email
                    )}
                  </td>
                  <td>
                    {editingUser === usuario._id ? (
                      <select
                        name="role"
                        value={editForm.role}
                        onChange={handleEditChange}
                        className="edit-select"
                      >
                        <option value="recepcionista">Recepcionista</option>
                        <option value="dentista">Dentista</option>
                        <option value="psicologa">Psicóloga</option>
                        <option value="admin">Administrador</option>
                      </select>
                    ) : (
                      <span className={getRoleBadgeClass(usuario.role)}>
                        {usuario.role}
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {editingUser === usuario._id ? (
                        <>
                          <button
                            className="btn-edit"
                            onClick={() => handleUpdate(usuario._id)}
                          >
                            💾 Salvar
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => setEditingUser(null)}
                          >
                            ❌ Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="btn-edit"
                            onClick={() => handleEdit(usuario)}
                          >
                            ✏️ Editar
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDelete(usuario._id, usuario.email)}
                          >
                            🗑️ Excluir
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {usuarios.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
            Nenhum usuário encontrado.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;