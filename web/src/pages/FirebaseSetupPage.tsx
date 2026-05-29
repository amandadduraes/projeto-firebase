import { ContentCopyOutlined, SettingsOutlined } from '@mui/icons-material';
import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';

const envExample = `VITE_FIREBASE_API_KEY=sua_api_key
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
VITE_FIREBASE_APP_ID=1:000000000000:web:xxxxxxxxxxxxxxxxxxxxxx`;

export const FirebaseSetupPage = () => (
  <main className="flex min-h-screen items-center justify-center bg-stone-100 px-4 py-10">
    <Card className="w-full max-w-2xl">
      <CardContent className="p-8">
        <Stack spacing={3}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <SettingsOutlined color="primary" />
            <Typography variant="h5">Configuração do Firebase</Typography>
          </Stack>

          <Alert severity="warning">
            O app está rodando, mas ainda falta preencher o arquivo <strong>web/.env.local</strong>.
          </Alert>

          <Typography color="text.secondary">
            Crie um app Web no Firebase, copie as credenciais e reinicie o servidor Vite.
          </Typography>

          <div className="rounded-md bg-stone-950 p-4 text-sm text-stone-100">
            <Stack direction="row" spacing={1} alignItems="center" className="mb-3 text-stone-300">
              <ContentCopyOutlined fontSize="small" />
              <span>web/.env.local</span>
            </Stack>
            <pre className="overflow-x-auto whitespace-pre-wrap">{envExample}</pre>
          </div>
        </Stack>
      </CardContent>
    </Card>
  </main>
);
