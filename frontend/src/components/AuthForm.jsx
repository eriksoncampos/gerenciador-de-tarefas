import React, { useState } from 'react';
import api from '../services/api';
import './AuthForm.css'; // Opcional para estilos

export default function AuthForm({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    const endpoint = isLogin ? '/auth/login' : '/auth/register';

    try {
      const response = await api.post(endpoint, { email, password });
      
      // Fluxo de Registro Automático ou Login Direto
      if (isLogin) {
        const { user, token } = response.data;

        // Salva os dados no localStorage
        localStorage.setItem('@App:token', token);
        localStorage.setItem('@App:user', JSON.stringify(user));

        // Callback para atualizar o estado global da aplicação
        if (onLoginSuccess) {
          onLoginSuccess(user);
        }
      } else {
        setIsLogin(true);
        setPassword('');
        setNotice('Conta criada com sucesso. Faça login para continuar.');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    setError('');
    setNotice('');
    setPassword('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <p className="auth-eyebrow">Gerenciador de tarefas</p>
        <h1>{isLogin ? 'Entrar no sistema' : 'Criar conta'}</h1>
        
        {error && <div className="auth-error" role="alert">{error}</div>}
        {notice && <div className="auth-notice" role="status">{notice}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="auth-email">E-mail</label>
            <input 
              id="auth-email"
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="seu@email.com"
              autoComplete="username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="auth-password">Senha</label>
            <input 
              id="auth-password"
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="********"
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
          </div>

          <button type="submit" disabled={loading} className="auth-button" aria-busy={loading}>
            {loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Cadastrar')}
          </button>
        </form>

        <p className="auth-toggle">
          {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
          <button 
            type="button" 
            onClick={handleToggleMode} 
            className="toggle-link"
          >
            {isLogin ? 'Cadastre-se' : 'Faça login'}
          </button>
        </p>
      </div>
    </div>
  );
}
