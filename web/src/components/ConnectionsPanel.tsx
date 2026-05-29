import { Add, DeleteOutline, EditOutlined, HubOutlined } from '@mui/icons-material';
import {
  Alert,
  Button,
  Card,
  CardContent,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { db } from '../lib/firebase';
import type { Connection } from '../types/domain';
import { EntityDialog } from './EntityDialog';
import { EmptyState } from './EmptyState';
import { useFirestoreList } from '../hooks/useFirestoreList';

type ConnectionsPanelProps = {
  userId: string;
  selectedConnectionId: string | null;
  onSelectConnection: (connectionId: string | null) => void;
};

export const ConnectionsPanel = ({
  userId,
  selectedConnectionId,
  onSelectConnection,
}: ConnectionsPanelProps) => {
  const constraints = useMemo(() => [where('ownerId', '==', userId)], [userId]);
  const { data: connections, loading, error } = useFirestoreList<Connection>(
    'connections',
    constraints,
    'createdAt',
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Connection | null>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    if (!selectedConnectionId && connections.length > 0) {
      onSelectConnection(connections[0].id);
    }
    if (selectedConnectionId && !connections.some((connection) => connection.id === selectedConnectionId)) {
      onSelectConnection(connections[0]?.id ?? null);
    }
  }, [connections, onSelectConnection, selectedConnectionId]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDialogOpen(true);
  };

  const openEdit = (connection: Connection) => {
    setEditing(connection);
    setName(connection.name);
    setDialogOpen(true);
  };

  const save = () => {
    const trimmedName = name.trim();
    if (!db || !trimmedName) return;

    setDialogOpen(false);

    const operation = editing
      ? updateDoc(doc(db, 'connections', editing.id), {
        name: trimmedName,
        updatedAt: serverTimestamp(),
      })
      : addDoc(collection(db, 'connections'), {
        ownerId: userId,
        name: trimmedName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

    void operation.catch(() => {
      window.alert('Não foi possível salvar a conexão. Verifique as permissões do Firestore.');
    });
  };

  const remove = async (connection: Connection) => {
    if (!db) return;
    if (!window.confirm(`Excluir a conexão "${connection.name}"?`)) return;
    await deleteDoc(doc(db, 'connections', connection.id));
  };

  return (
    <Card className="h-fit">
      <CardContent>
        <Stack spacing={3}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <HubOutlined color="primary" />
            <Typography variant="h6" className="flex-1">
              Conexões
            </Typography>
            <Tooltip title="Nova conexão">
              <IconButton color="primary" onClick={openCreate}>
                <Add />
              </IconButton>
            </Tooltip>
          </Stack>

          {error && <Alert severity="error">{error.message}</Alert>}

          {!loading && connections.length === 0 ? (
            <EmptyState
              title="Nenhuma conexão"
              description="Crie uma conexão para organizar contatos e mensagens."
              action={
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                  Criar conexão
                </Button>
              }
            />
          ) : (
            <List disablePadding>
              {connections.map((connection) => (
                <ListItemButton
                  key={connection.id}
                  selected={connection.id === selectedConnectionId}
                  onClick={() => onSelectConnection(connection.id)}
                  className="rounded-md"
                >
                  <ListItemText primary={connection.name} />
                  <Tooltip title="Editar">
                    <IconButton
                      size="small"
                      onClick={(event) => {
                        event.stopPropagation();
                        openEdit(connection);
                      }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Excluir">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(event) => {
                        event.stopPropagation();
                        void remove(connection);
                      }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </ListItemButton>
              ))}
            </List>
          )}
        </Stack>
      </CardContent>

      <EntityDialog
        open={dialogOpen}
        title={editing ? 'Editar conexão' : 'Nova conexão'}
        submitLabel={editing ? 'Salvar' : 'Criar'}
        fields={[
          {
            name: 'name',
            label: 'Nome',
            value: name,
            required: true,
            onChange: setName,
          },
        ]}
        onClose={() => setDialogOpen(false)}
        onSubmit={save}
      />
    </Card>
  );
};
