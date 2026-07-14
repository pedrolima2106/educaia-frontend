import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/painel.css";

export default function Painel() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [materiais, setMateriais] = useState([]);
  const [mostrarGerador, setMostrarGerador] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [form, setForm] = useState({
    id: "",
    titulo: "",
    tipo: "Plano de Aula",
    conteudo: "",
    serie: "",
    disciplina: "",
    duracao: "",
    tema: "",
    objetivos: ""
  });

  useEffect(() => {
    const dadosUsuario = localStorage.getItem("usuario");
    if (!dadosUsuario) {
      navigate("/login");
      return;
    }
    setUsuario(JSON.parse(dadosUsuario));
    carregarMateriais();
  }, [navigate]);

  async function carregarMateriais() {
    try {
      const id = JSON.parse(localStorage.getItem("usuario")).id;
      const res = await axios.get(`http://localhost:5276/api/Materiais/usuario/${id}`);
      setMateriais(res.data);
    } catch (err) {
      console.error("Erro ao carregar materiais:", err);
    }
  }

  async function gerarPlano() {
    if (!form.serie || !form.disciplina || !form.tema) {
      alert("Preencha Série, Disciplina e Tema!");
      return;
    }

    setCarregando(true);
    try {
      const res = await axios.post("http://localhost:5276/api/Gerador/plano-aula", {
        serie: form.serie,
        disciplina: form.disciplina,
        duracao: form.duracao,
        tema: form.tema,
        objetivos: form.objetivos
      });

      setForm(prev => ({
        ...prev,
        titulo: res.data.Titulo,
        conteudo: res.data.Conteudo
      }));
      setMostrarGerador(true);
    } catch (err) {
      alert("Erro ao gerar plano: " + (err.response?.data?.Erro || err.message));
    } finally {
      setCarregando(false);
    }
  }

  async function salvarMaterial() {
    if (!form.titulo || !form.conteudo) {
      alert("Preencha Título e Conteúdo!");
      return;
    }

    try {
      const idUsuario = JSON.parse(localStorage.getItem("usuario")).id;
      if (form.id) {
        await axios.put(`http://localhost:5276/api/Materiais/${form.id}`, {
          titulo: form.titulo,
          tipo: form.tipo,
          conteudo: form.conteudo,
          usuarioId: idUsuario
        });
      } else {
        await axios.post("http://localhost:5276/api/Materiais", {
          titulo: form.titulo,
          tipo: form.tipo,
          conteudo: form.conteudo,
          usuarioId: idUsuario
        });
      }

      limparFormulario();
      await carregarMateriais();
      alert("Material salvo com sucesso!");
    } catch (err) {
      alert("Erro ao salvar: " + err.message);
    }
  }

  function editarMaterial(mat) {
    setForm({
      id: mat.id,
      titulo: mat.titulo,
      tipo: mat.tipo,
      conteudo: mat.conteudo,
      serie: "",
      disciplina: "",
      duracao: "",
      tema: "",
      objetivos: ""
    });
    setMostrarGerador(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function excluirMaterial(id) {
    if (!window.confirm("Tem certeza que deseja excluir?")) return;
    try {
      await axios.delete(`http://localhost:5276/api/Materiais/${id}`);
      await carregarMateriais();
    } catch (err) {
      alert("Erro ao excluir: " + err.message);
    }
  }

  function limparFormulario() {
    setForm({
      id: "",
      titulo: "",
      tipo: "Plano de Aula",
      conteudo: "",
      serie: "",
      disciplina: "",
      duracao: "",
      tema: "",
      objetivos: ""
    });
    setMostrarGerador(false);
  }

  function sair() {
    localStorage.removeItem("usuario");
    navigate("/login");
  }

  if (!usuario) return null;

  return (
    <div className="pagina-painel">
      {/* Cabeçalho */}
      <header className="cabecalho">
        <h1>EducaIA</h1>
        <div className="usuario-logado">
          <span>👤 {usuario.nome}</span>
          <button className="btn-sair" onClick={sair}>🚪 Sair</button>
        </div>
      </header>

      <main className="conteudo-painel">
        {/* Seção Gerador de Plano */}
        <section className="secao-gerador">
          <h2>🤖 Gerador Inteligente de Planos de Aula</h2>
          <p>Gere planos completos e alinhados à BNCC em segundos</p>
          
          {!mostrarGerador && (
            <button 
              className="btn-gerar-plano" 
              onClick={() => setMostrarGerador(true)}
            >
              ✨ Gerar Plano com IA
            </button>
          )}
        </section>

        {/* Formulário */}
        {mostrarGerador && (
          <section className="form-material">
            <h3>{form.id ? "✏ Editar Material" : "📄 Novo Material"}</h3>

            {!form.id && (
              <>
                <div className="grupo-campo">
                  <label>Série/Ano</label>
                  <input
                    type="text"
                    value={form.serie}
                    onChange={e => setForm({...form, serie: e.target.value})}
                    placeholder="Ex: 5º Ano do Ensino Fundamental"
                  />
                </div>

                <div className="grupo-campo">
                  <label>Disciplina</label>
                  <input
                    type="text"
                    value={form.disciplina}
                    onChange={e => setForm({...form, disciplina: e.target.value})}
                    placeholder="Ex: Matemática"
                  />
                </div>

                <div className="grupo-campo">
                  <label>Duração</label>
                  <input
                    type="text"
                    value={form.duracao}
                    onChange={e => setForm({...form, duracao: e.target.value})}
                    placeholder="Ex: 2 aulas de 45min"
                  />
                </div>

                <div className="grupo-campo">
                  <label>Tema</label>
                  <input
                    type="text"
                    value={form.tema}
                    onChange={e => setForm({...form, tema: e.target.value})}
                    placeholder="Ex: Frações equivalentes"
                  />
                </div>

                <div className="grupo-campo">
                  <label>Objetivos Gerais</label>
                  <textarea
                    rows="3"
                    value={form.objetivos}
                    onChange={e => setForm({...form, objetivos: e.target.value})}
                    placeholder="O que os alunos devem aprender?"
                  />
                </div>

                <button 
                  className="btn-gerar-plano" 
                  onClick={gerarPlano}
                  disabled={carregando}
                  style={{marginBottom: "24px", width: "100%"}}
                >
                  {carregando ? "⏳ Gerando plano..." : "✨ Gerar Plano com IA"}
                </button>
              </>
            )}

            <div className="grupo-campo">
              <label>Título</label>
              <input
                type="text"
                value={form.titulo}
                onChange={e => setForm({...form, titulo: e.target.value})}
                placeholder="Título do material"
              />
            </div>

            <div className="grupo-campo">
              <label>Tipo de Material</label>
              <select
                value={form.tipo}
                onChange={e => setForm({...form, tipo: e.target.value})}
              >
                <option>Plano de Aula</option>
                <option>Resumo</option>
                <option>Exercícios</option>
                <option>Avaliação</option>
              </select>
            </div>

            <div className="grupo-campo">
              <label>Conteúdo</label>
              <textarea
                rows="12"
                value={form.conteudo}
                onChange={e => setForm({...form, conteudo: e.target.value})}
                placeholder="Conteúdo do material..."
              />
            </div>

            <div style={{display: "flex", gap: "12px"}}>
              <button className="btn-salvar" onClick={salvarMaterial}>
                💾 Salvar Material
              </button>
              <button 
                className="btn-excluir" 
                onClick={limparFormulario}
                style={{background: "#F3F4F6", color: "#4B5563"}}
              >
                Cancelar
              </button>
            </div>
          </section>
        )}

        {/* Lista de Materiais */}
        <section className="secao-materiais">
          <h3>📚 Meus Materiais</h3>

          {materiais.length === 0 ? (
            <div style={{
              background: "white",
              padding: "40px",
              borderRadius: "12px",
              textAlign: "center",
              color: "#6B7280"
            }}>
              <p style={{fontSize: "18px"}}>Você ainda não tem materiais salvos.</p>
              <p>Clique em "Gerar Plano com IA" para começar!</p>
            </div>
          ) : (
            materiais.map(mat => (
              <div key={mat.id} className="card-material">
                <h4>{mat.titulo}</h4>
                <span className="tipo-material">{mat.tipo}</span>
                <div className="data-material">
                  📅 {new Date(mat.dataCriacao).toLocaleDateString("pt-BR")}
                </div>
                <div className="acoes-card">
                  <button className="btn-editar" onClick={() => editarMaterial(mat)}>
                    ✏ Editar
                  </button>
                  <button className="btn-excluir" onClick={() => excluirMaterial(mat.id)}>
                    🗑 Excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}