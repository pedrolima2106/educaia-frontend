import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Painel() {
  const navigate = useNavigate();
  const [usuarioId, setUsuarioId] = useState(null);
  const [materiais, setMateriais] = useState([]);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [mostrarGerador, setMostrarGerador] = useState(false);
  const [form, setForm] = useState({ id: "", titulo: "", tipo: "", conteudo: "" });
  const [formGerador, setFormGerador] = useState({
    serie: "",
    disciplina: "",
    duracao: "",
    tema: "",
    objetivos: ""
  });
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem("usuarioId");
    if (!id) return navigate("/");
    const idNum = Number(id);
    setUsuarioId(idNum);
    carregarMateriais(idNum);
  }, [navigate]);

  const carregarMateriais = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5276/api/Materiais/usuario/${id}`);
      const dadosFormatados = res.data.map(item => ({
        Id: item.id || item.Id,
        Titulo: item.titulo || item.Titulo,
        Tipo: item.tipo || item.Tipo,
        Conteudo: item.conteudo || item.Conteudo,
        DataCriacao: item.dataCriacao || item.DataCriacao
      }));
      setMateriais(dadosFormatados);
    } catch (err) {
      console.log("❌ Erro ao carregar:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeGerador = (e) => {
    const { name, value } = e.target;
    setFormGerador(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usuarioId) return alert("Faça login novamente!");

    const dadosParaEnviar = {
      UsuarioId: usuarioId,
      Titulo: form.titulo.trim(),
      Tipo: form.tipo.trim(),
      Conteudo: form.conteudo.trim()
    };

    try {
      if (modoEdicao && form.id) {
        await axios.put(`http://localhost:5276/api/Materiais/${form.id}`, dadosParaEnviar);
        alert("✅ Atualizado!");
      } else {
        await axios.post(`http://localhost:5276/api/Materiais`, dadosParaEnviar);
        alert("✅ Salvo!");
      }
      resetarFormulario();
      carregarMateriais(usuarioId);
    } catch (err) {
      console.log("❌ Erro ao salvar:", err.response?.data || err);
    }
  };

  const gerarPlano = async (e) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const res = await axios.post(`http://localhost:5276/api/Gerador/plano-aula`, formGerador);
      // Preenche o formulário com o resultado gerado
      setForm({
        id: "",
        titulo: res.data.Titulo,
        tipo: "Plano de Aula",
        conteudo: res.data.Conteudo
      });
      setMostrarGerador(false);
      alert("✅ Plano gerado! Agora é só salvar ou editar antes de salvar.");
    } catch (err) {
      console.log("❌ Erro ao gerar:", err.response?.data || err);
      alert("❌ Não foi possível gerar o plano: " + (err.response?.data?.Erro || err.message));
    }
    setCarregando(false);
  };

  const editar = (mat) => {
    setModoEdicao(true);
    setForm({
      id: mat.Id,
      titulo: mat.Titulo || "",
      tipo: mat.Tipo || "",
      conteudo: mat.Conteudo || ""
    });
    window.scrollTo({ top: 0 });
  };

  const excluir = async (id) => {
    if (!window.confirm("Tem certeza?")) return;
    try {
      await axios.delete(`http://localhost:5276/api/Materiais/${id}`);
      carregarMateriais(usuarioId);
    } catch (err) {
      console.log("❌ Erro ao excluir:", err);
    }
  };

  const resetarFormulario = () => {
    setModoEdicao(false);
    setForm({ id: "", titulo: "", tipo: "", conteudo: "" });
    setFormGerador({ serie: "", disciplina: "", duracao: "", tema: "", objetivos: "" });
  };

  const sair = () => {
    localStorage.removeItem("usuarioId");
    navigate("/");
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "2rem auto", padding: "0 1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h1>EducaIA — Meus Materiais</h1>
        <button onClick={sair} style={{ padding: "0.6rem 1.2rem", backgroundColor: "#dc2626", color: "white", border: "none", borderRadius: "6px" }}>Sair</button>
      </div>

      {/* Botão para abrir o gerador */}
      <div style={{ marginBottom: "1.5rem" }}>
        <button 
          onClick={() => setMostrarGerador(!mostrarGerador)}
          style={{ padding: "0.7rem 1.2rem", backgroundColor: "#7c3aed", color: "white", border: "none", borderRadius: "6px", fontSize: "1rem" }}
        >
          {mostrarGerador ? "Fechar Gerador" : "✨ Gerar Plano de Aula com IA"}
        </button>
      </div>

      {/* Formulário do Gerador */}
      {mostrarGerador && (
        <div style={{ border: "1px solid #c4b5fd", borderRadius: "8px", padding: "1.5rem", marginBottom: "2rem", backgroundColor: "#faf5ff" }}>
          <h3>Gerar Plano de Aula</h3>
          <form onSubmit={gerarPlano} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
            <input
              type="text"
              name="serie"
              placeholder="Série / Ano (ex: 7º ano do Ensino Fundamental)"
              value={formGerador.serie}
              onChange={handleChangeGerador}
              required
              style={{ padding: "0.7rem", border: "1px solid #ccc", borderRadius: "6px" }}
            />
            <input
              type="text"
              name="disciplina"
              placeholder="Disciplina"
              value={formGerador.disciplina}
              onChange={handleChangeGerador}
              required
              style={{ padding: "0.7rem", border: "1px solid #ccc", borderRadius: "6px" }}
            />
            <input
              type="text"
              name="duracao"
              placeholder="Duração (ex: 2 aulas / 1 hora e meia)"
              value={formGerador.duracao}
              onChange={handleChangeGerador}
              style={{ padding: "0.7rem", border: "1px solid #ccc", borderRadius: "6px" }}
            />
            <input
              type="text"
              name="tema"
              placeholder="Tema da aula"
              value={formGerador.tema}
              onChange={handleChangeGerador}
              required
              style={{ padding: "0.7rem", border: "1px solid #ccc", borderRadius: "6px" }}
            />
            <textarea
              name="objetivos"
              placeholder="Objetivos gerais que quer alcançar"
              rows="3"
              value={formGerador.objetivos}
              onChange={handleChangeGerador}
              style={{ padding: "0.7rem", border: "1px solid #ccc", borderRadius: "6px" }}
            />
            <button 
              type="submit" 
              disabled={carregando}
              style={{ padding: "0.8rem", backgroundColor: "#7c3aed", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
            >
              {carregando ? "Gerando... Aguarde" : "Criar Plano"}
            </button>
          </form>
        </div>
      )}

      {/* Formulário de cadastro/edição */}
      <div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "1.5rem", marginBottom: "2rem" }}>
        <h3>{modoEdicao ? "✏️ Editar Material" : "➕ Novo Material"}</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
          <input
            type="text"
            name="titulo"
            placeholder="Título do material"
            value={form.titulo}
            onChange={handleChange}
            required
            style={{ padding: "0.75rem", border: "1px solid #ccc", borderRadius: "6px", fontSize: "1rem" }}
          />
          <select
            name="tipo"
            value={form.tipo}
            onChange={handleChange}
            required
            style={{ padding: "0.75rem", border: "1px solid #ccc", borderRadius: "6px", fontSize: "1rem" }}
          >
            <option value="">Selecione o tipo</option>
            <option value="Plano de Aula">Plano de Aula</option>
            <option value="Exercícios">Exercícios</option>
            <option value="Resumo">Resumo</option>
            <option value="Avaliação">Avaliação</option>
          </select>
          <textarea
            name="conteudo"
            placeholder="Conteúdo do material"
            rows="8"
            value={form.conteudo}
            onChange={handleChange}
            required
            style={{ padding: "0.75rem", border: "1px solid #ccc", borderRadius: "6px", resize: "vertical", fontSize: "1rem" }}
          />
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
            <button
              type="submit"
              style={{ flex: 1, padding: "0.9rem", backgroundColor: "#16a34a", color: "white", border: "none", borderRadius: "6px", fontSize: "1rem" }}
            >
              {modoEdicao ? "Atualizar Material" : "Salvar Material"}
            </button>
            {modoEdicao && (
              <button
                type="button"
                onClick={resetarFormulario}
                style={{ padding: "0.9rem", backgroundColor: "#9ca3af", color: "white", border: "none", borderRadius: "6px", fontSize: "1rem" }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Lista de materiais */}
      <div>
        <h3>Meus Materiais ({materiais.length})</h3>
        {materiais.length === 0 ? (
          <p style={{ color: "#666", fontStyle: "italic" }}>Nenhum material cadastrado.</p>
        ) : (
          materiais.map(mat => (
            <div key={mat.Id} style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "1.2rem", marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ margin: 0 }}>{mat.Titulo || "Sem título"}</h4>
                <span style={{ fontSize: "0.85rem", color: "#666" }}>{mat.DataCriacao || "Sem data"}</span>
              </div>
              <p style={{ color: "#2563eb", margin: "0.5rem 0" }}>{mat.Tipo || "Sem tipo"}</p>
              <p style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>{mat.Conteudo || "Sem conteúdo"}</p>
              <div style={{ marginTop: "1rem", display: "flex", gap: "0.7rem" }}>
                <button onClick={() => editar(mat)} style={{ padding: "0.5rem 1rem", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "4px" }}>Editar</button>
                <button onClick={() => excluir(mat.Id)} style={{ padding: "0.5rem 1rem", backgroundColor: "#dc2626", color: "white", border: "none", borderRadius: "4px" }}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Painel;