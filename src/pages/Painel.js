import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Painel() {
  const navigate = useNavigate();
  const [usuarioId, setUsuarioId] = useState(null);
  const [materiais, setMateriais] = useState([]);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [form, setForm] = useState({
    id: "",
    titulo: "",
    tipo: "",
    conteudo: ""
  });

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
      console.log("✅ Dados recebidos da API:", res.data);
      // ↓ Garante que os nomes dos campos sejam lidos corretamente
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

  const editar = (mat) => {
    setModoEdicao(true);
    setForm({
      id: mat.Id,
      titulo: mat.Titulo || "",
      tipo: mat.Tipo || "",
      conteudo: mat.Conteudo || ""
    });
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
            rows="6"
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