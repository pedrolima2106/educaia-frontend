import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const fazerLogin = async (e) => {
    e.preventDefault();
    try {
      const resposta = await axios.post(
        'http://localhost:5276/api/Usuarios/login',
        { Email: email, Senha: senha },
        { headers: { 'Content-Type': 'application/json' } }
      );
      alert(resposta.data.mensagem);
      localStorage.setItem('usuarioId', resposta.data.usuarioId);
      navigate('/painel');
    } catch (erro) {
      console.log("Erro:", erro.response?.data);
      const mensagem = erro.response?.data?.mensagem || erro.message;
      alert(mensagem);
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto', padding: '2rem' }}>
      <h1 style={{ textAlign: 'center', color: '#2563eb' }}>EducaIA</h1>
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Acesso ao Sistema</h2>

      <form onSubmit={fazerLogin}>
        <div style={{ marginBottom: '1.2rem' }}>
          <label>E-mail:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '0.7rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label>Senha:</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            style={{ width: '100%', padding: '0.7rem', border: '1px solid #ccc', borderRadius: '6px' }}
          />
        </div>

        <button
          type="submit"
          style={{ width: '100%', padding: '0.9rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' }}
        >
          Entrar
        </button>

        <p style={{ textAlign: 'center', marginTop: '1rem' }}>
          Não tem conta? <Link to="/cadastro" style={{ color: '#2563eb', textDecoration: 'none' }}>Cadastre-se aqui</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;