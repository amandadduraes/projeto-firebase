import { MailOutline, LockOutlined, PersonAddAlt, LoginOutlined } from '@mui/icons-material';
import {
  Alert,
  Button,
  Card,
  CardContent,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { FormEvent, useState } from 'react';
import { auth } from '../lib/firebase';

type AuthPageProps = {
  mode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
};

const getAuthErrorMessage = (caught: unknown) => {
  const message = caught instanceof Error ? caught.message : '';

  if (message.includes('auth/invalid-credential')) {
    return 'E-mail ou senha não conferem. Se o cadastro falhou antes, crie a conta novamente.';
  }
  if (message.includes('auth/email-already-in-use')) {
    return 'Este e-mail já está cadastrado. Use a opção "Já tenho conta".';
  }
  if (message.includes('auth/weak-password')) {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  if (message.includes('auth/configuration-not-found')) {
    return 'Ative o login por E-mail/senha no Firebase Authentication.';
  }
  if (message.includes('auth/too-many-requests')) {
    return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
  }

  return message || 'Não foi possível autenticar.';
};

export const AuthPage = ({ mode, onModeChange }: AuthPageProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === 'register';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (!auth) {
        throw new Error('Firebase não configurado.');
      }

      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  const recoverPassword = async () => {
    setError('');
    setSuccess('');

    if (!auth) {
      setError('Firebase não configurado.');
      return;
    }

    if (!email.trim()) {
      setError('Informe seu e-mail para receber o link de redefinição.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccess('Enviamos um link de redefinição para o seu e-mail.');
    } catch (caught) {
      setError(getAuthErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          <Stack spacing={3}>
            <div>
              <Typography variant="h4">Broadcast SaaS</Typography>
              <Typography color="text.secondary" className="mt-2">
                {isRegister ? 'Crie sua área para começar.' : 'Acesse sua área de envio.'}
              </Typography>
            </div>

            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">{success}</Alert>}

            <Stack component="form" spacing={2} onSubmit={submit}>
              <TextField
                label="E-mail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutline fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Senha"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                fullWidth
                inputProps={{ minLength: 6 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={submitting}
                startIcon={isRegister ? <PersonAddAlt /> : <LoginOutlined />}
              >
                {isRegister ? 'Cadastrar' : 'Entrar'}
              </Button>
            </Stack>

            {!isRegister && (
              <Button onClick={() => void recoverPassword()} disabled={submitting}>
                Esqueci minha senha
              </Button>
            )}

            <Button onClick={() => onModeChange(isRegister ? 'login' : 'register')}>
              {isRegister ? 'Já tenho conta' : 'Criar conta'}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </main>
  );
};
