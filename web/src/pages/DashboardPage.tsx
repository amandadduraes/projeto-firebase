import { LogoutOutlined } from '@mui/icons-material';
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import { signOut, type User } from 'firebase/auth';
import { useState } from 'react';
import { ConnectionsPanel } from '../components/ConnectionsPanel';
import { ContactsPanel } from '../components/ContactsPanel';
import { MessagesPanel } from '../components/MessagesPanel';
import { auth } from '../lib/firebase';

type DashboardPageProps = {
  user: User;
};

export const DashboardPage = ({ user }: DashboardPageProps) => {
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);

  return (
    <Box className="min-h-screen bg-stone-100">
      <AppBar position="sticky" elevation={0} color="inherit">
        <Toolbar className="border-b border-stone-200">
          <Typography variant="h6" className="flex-1">
            Broadcast SaaS
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="body2" color="text.secondary" className="hidden sm:block">
              {user.email}
            </Typography>
            <Button
              color="inherit"
              startIcon={<LogoutOutlined />}
              onClick={() => {
                if (auth) void signOut(auth);
              }}
            >
              Sair
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" className="py-6">
        <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ConnectionsPanel
            userId={user.uid}
            selectedConnectionId={selectedConnectionId}
            onSelectConnection={setSelectedConnectionId}
          />
          <Stack spacing={5}>
            <ContactsPanel userId={user.uid} connectionId={selectedConnectionId} />
            <MessagesPanel userId={user.uid} connectionId={selectedConnectionId} />
          </Stack>
        </div>
      </Container>
    </Box>
  );
};
