import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Painel() {
  const navigate = useNavigate();
  const [usuarioId, setUsuarioId] = useState(null);
  const [materiais, setMateriais] = useState([]);
  const [form, setForm] = useState({ titulo: '', tipo: '', conteudo: '' });
  const [carregando, setCarregando] = useState(false);

  // Recupera dados do usuário e carrega materiais
  useEffect(() => {
    const id = localStorage.getItem('usuarioId');
    if (!id) {
      navigate('/');
      return;
    }
    setUsuarioId(id);
    carregarMateriais(id);
  }, [navigate]);

  const carregarMateriais = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5276/api/Materiais/usuario/${id}`);
      setMateriais(res.data);
    } catch (err) {
      console.log(err);
      alert('Erro ao carregar materiais');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      await axios.post('http://localhost:5276/api/Materiais', {
        UsuarioId: parseInt(usuarioId),
        Titulo: form.titulo,
        Tipo: form.tipo,
        Conteudo: form.conteudo
      });
      alert('Material salvo com sucesso!');
      setForm({ titulo: '', tipo: '', conteudo: '' });
      carregarMateriais(usuarioId);
    } catch (err) {
      alert(err.response?.data?.mensagem || 'Erro ao salvar');
    }
    setCarregando(false);
  };

  const excluir = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir?')) return;
    try {
      await axios.delete(`http://localhost:5276/api/Materiais/${id}`);
      carregarMateriais(usuarioId);
    } catch (err) {
      alert('Erro ao excluir');
    }
  };

  const sair = () => {
    localStorage.removeItem('usuarioId');
    navigate('/');
  };

  // Função segura para formatar a data
  const formatarData = (dataTexto) => {
    try {
      return new Date(dataTexto).toLocaleDateString('pt-BR');
    } catch {
      return 'Data não informada';
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: '#2563eb' }}>📚 EducaIA — Meus Materiais</h1>
        <button onClick={sair} style={{ padding: '0.6rem 1.2rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Sair</button>
      </div>

      {/* Formulário de criação */}
      <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h3>Novo Material</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <input
            type="text"
            name="titulo"
            placeholder="Título do material"
            value={form.titulo}
            onChange={handleChange}
            required
            style={{ padding: '0.7rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
          <select
            name="tipo"
            value={form.tipo}
            onChange={handleChange}
            required
            style={{ padding: '0.7rem', border: '1px solid #ccc', borderRadius: '6px' }}
          >
            <option value="">Selecione o tipo</option>
            <option value="Plano de Aula">Plano de Aula</option>
            <option value="Exercícios">Exercícios</option>
            <option value="Resumo">Resumo</option>
            <option value="Avaliação">Avaliação</option>
          </select>
          <textarea
            name="conteudo"
            placeholder="Conteúdo / texto do material"
            rows="6"
            value={form.conteudo}
            onChange={handleChange}
            required
            style={{ padding: '0.7rem', border: '1px solid #ccc', borderRadius: '6px', resize: 'vertical' }}
          />
          <button
            type="submit"
            disabled={carregando}
            style={{ padding: '0.8rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem' }}
          >
            {carregando ? 'Salvando...' : 'Salvar Material'}
          </button>
        </form>
      </div>

      {/* Lista de materiais */}
      <div>
        <h3>Meus Materiais ({materiais.length})</h3>
        {materiais.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>Nenhum material cadastrado ainda.</p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {materiais.map(mat => (
              <div key={mat.Id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0 }}>{mat.Titulo}</h4>
                  <span style={{ fontSize: '0.85rem', color: '#666' }}>{formatarData(mat.DataCriacao)}</span>
                </div>
                <p style={{ color: '#2563eb', margin: '0.5rem 0' }}>{mat.Tipo}</p>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{mat.Conteudo}</p>
                <button
                  onClick={() => excluir(mat.Id)}
                  style={{ marginTop: '0.8rem', padding: '0.4rem 0.8rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Painel;