import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Icon, Text } from '@ds';
import { useAuth, type UserRole } from '@/shared/auth';
import styles from './RegisterPage.module.css';

/**
 * Perfis oferecidos no cadastro.
 *
 * Cada um leva a uma área diferente da aplicação, então a escolha precisa ser
 * consciente — daí o cartão com descrição, em vez de um `<select>` com três
 * palavras soltas. Quem não sabe a diferença entre "cliente" e "portaria" num
 * dropdown escolhe errado e não entende por que a tela seguinte está vazia.
 */
const ROLES: Array<{
  id: UserRole;
  label: string;
  description: string;
  icon: 'ticket' | 'grid' | 'scan';
  redirect: string;
}> = [
  {
    id: 'client',
    label: 'Quero comprar ingressos',
    description: 'Navegue pelos eventos, compre e receba seus ingressos com QR Code.',
    icon: 'ticket',
    redirect: '/',
  },
  {
    id: 'organizer',
    label: 'Quero criar eventos',
    description: 'Publique eventos, defina assentos e preços e acompanhe a ocupação.',
    icon: 'grid',
    redirect: '/meus-eventos',
  },
  {
    id: 'gate',
    label: 'Trabalho na portaria',
    description: 'Valide ingressos na entrada, por leitura de QR Code ou digitação.',
    icon: 'scan',
    redirect: '/portaria',
  },
];

export function RegisterPage() {
  const { register, openLoginModal } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('client');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (password.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password, role);

      // Cada perfil entra direto na sua área: mandar um organizador recém-criado
      // para a home do cliente o faria procurar onde criar o evento.
      const destination = ROLES.find((option) => option.id === role)?.redirect ?? '/';

      navigate(destination);
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'msg' in err
          ? String((err as { msg: unknown }).msg)
          : 'Erro ao criar conta.';

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Criar sua conta</h1>

        <form onSubmit={handleSubmit} className={styles.form}>
          <fieldset className={styles.roles}>
            <legend className={styles.rolesLegend}>Como você vai usar o ViaPass?</legend>

            <div className={styles.roleOptions}>
              {ROLES.map((option) => (
                <label
                  key={option.id}
                  className={styles.role}
                  data-selected={role === option.id || undefined}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.id}
                    checked={role === option.id}
                    onChange={() => setRole(option.id)}
                    className={styles.roleInput}
                  />
                  <span className={styles.roleIcon} aria-hidden="true">
                    <Icon name={option.icon} size="md" />
                  </span>
                  <span className={styles.roleText}>
                    <span className={styles.roleLabel}>{option.label}</span>
                    <span className={styles.roleDescription}>{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <Input
            label="Nome completo"
            placeholder="Seu nome completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
          <Input
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Input
            label="Senha"
            type="password"
            placeholder="Mínimo 8 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
          <Input
            label="Confirmar senha"
            type="password"
            placeholder="Repita a senha"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />

          {error && (
            <div className={styles.error} role="alert">
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" className={styles.submitBtn} loading={loading}>
            Criar conta
          </Button>

          <div className={styles.footer}>
            <Text>Já tem conta?</Text>
            <button type="button" onClick={openLoginModal} className={styles.link}>
              Faça login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
