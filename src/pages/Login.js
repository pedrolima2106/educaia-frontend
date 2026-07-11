const fazerLogin = async (e) => {
  e.preventDefault();
  try {
    const resposta = await axios.post(
      'http://localhost:5276/api/Usuarios/login',
      { Email: email, Senha: senha },
      { headers: { 'Content-Type': 'application/json' } }
    );
    alert(resposta.data.mensagem);
    // Salva o ID do usuário para usar no painel
    localStorage.setItem('usuarioId', resposta.data.usuarioId);
    navigate('/painel');
  } catch (erro) {
    console.log("Detalhe do erro:", erro.response?.data);
    const mensagem = erro.response?.data?.mensagem || erro.message;
    alert(mensagem);
  }
};