import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Input, Button, Text } from '@ds';
import { useAuth } from '@/shared/auth';
import styles from './LoginModal.module.css';

export function LoginModal() {
  const { isLoginModalOpen, closeLoginModal, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isLoginModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      window.location.reload();
    } catch (err: any) {
      setError(err.message || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterClick = () => {
    closeLoginModal();
    navigate('/cadastro');
  };

  return (
    <Modal isOpen={isLoginModalOpen} onClose={closeLoginModal} title="Entrar na sua conta">
      <form onSubmit={handleSubmit} className={styles.form}>
        <Input
          label="E-mail"
          type="email"
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Senha"
          type="password"
          placeholder="Sua senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <div className={styles.error}>{error}</div>}

        <Button type="submit" variant="primary" className={styles.submitBtn} disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>

        <div className={styles.footer}>
          <Text>Não tem conta ainda?</Text>
          <button type="button" onClick={handleRegisterClick} className={styles.link}>
            Cadastre-se
          </button>
        </div>
      </form>
    </Modal>
  );
}
