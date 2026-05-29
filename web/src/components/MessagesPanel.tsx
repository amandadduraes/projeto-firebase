import {
  Add,
  DeleteOutline,
  EditOutlined,
  MarkEmailReadOutlined,
  ScheduleOutlined,
} from '@mui/icons-material';
import {
  Alert,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  IconButton,
  Typography,
} from '@mui/material';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { useFirestoreList } from '../hooks/useFirestoreList';
import { db } from '../lib/firebase';
import type { Contact, Message, MessageStatus } from '../types/domain';
import { EmptyState } from './EmptyState';
import { EntityDialog } from './EntityDialog';

type MessagesPanelProps = {
  userId: string;
  connectionId: string | null;
};

type StatusFilter = 'all' | MessageStatus;

const toDatetimeLocal = (date: Date) => {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};

const formatTimestamp = (timestamp: Timestamp | null) => {
  if (!timestamp) return '-';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp.toDate());
};

export const MessagesPanel = ({ userId, connectionId }: MessagesPanelProps) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const contactConstraints = useMemo(
    () =>
      connectionId
        ? [where('ownerId', '==', userId), where('connectionId', '==', connectionId)]
        : [where('ownerId', '==', '__none__')],
    [connectionId, userId],
  );
  const messageConstraints = useMemo(() => {
    const base = connectionId
      ? [where('ownerId', '==', userId), where('connectionId', '==', connectionId)]
      : [where('ownerId', '==', '__none__')];
    return statusFilter === 'all' ? base : [...base, where('status', '==', statusFilter)];
  }, [connectionId, statusFilter, userId]);

  const { data: contacts } = useFirestoreList<Contact>('contacts', contactConstraints, 'name');
  const { data: messages, error } = useFirestoreList<Message>(
    'messages',
    messageConstraints,
    'scheduledAt',
  );

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Message | null>(null);
  const [body, setBody] = useState('');
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [scheduled, setScheduled] = useState(true);
  const [scheduledAt, setScheduledAt] = useState(toDatetimeLocal(new Date(Date.now() + 15 * 60_000)));

  const contactNameById = useMemo(
    () => new Map(contacts.map((contact) => [contact.id, contact.name])),
    [contacts],
  );

  const openCreate = () => {
    setEditing(null);
    setBody('');
    setContactIds([]);
    setScheduled(true);
    setScheduledAt(toDatetimeLocal(new Date(Date.now() + 15 * 60_000)));
    setDialogOpen(true);
  };

  const openEdit = (message: Message) => {
    setEditing(message);
    setBody(message.body);
    setContactIds(message.contactIds);
    setScheduled(message.status === 'scheduled');
    setScheduledAt(toDatetimeLocal(message.scheduledAt.toDate()));
    setDialogOpen(true);
  };

  const toggleContact = (contactId: string) => {
    setContactIds((current) =>
      current.includes(contactId)
        ? current.filter((id) => id !== contactId)
        : [...current, contactId],
    );
  };

  const save = () => {
    const trimmedBody = body.trim();
    if (!db || !connectionId || !trimmedBody || contactIds.length === 0) return;

    const status: MessageStatus = scheduled ? 'scheduled' : 'sent';
    const scheduledDate = scheduled ? new Date(scheduledAt) : new Date();
    const payload = {
      contactIds,
      body: trimmedBody,
      status,
      scheduledAt: Timestamp.fromDate(scheduledDate),
      sentAt: scheduled ? null : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setDialogOpen(false);

    const operation = editing
      ? updateDoc(doc(db, 'messages', editing.id), payload)
      : addDoc(collection(db, 'messages'), {
        ownerId: userId,
        connectionId,
        ...payload,
        createdAt: serverTimestamp(),
      });

    void operation.catch(() => {
      window.alert('Não foi possível salvar a mensagem. Verifique as permissões do Firestore.');
    });
  };

  const remove = async (message: Message) => {
    if (!db) return;
    if (!window.confirm('Excluir esta mensagem?')) return;
    await deleteDoc(doc(db, 'messages', message.id));
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} spacing={2}>
            <Stack direction="row" alignItems="center" spacing={1} className="flex-1">
              <MarkEmailReadOutlined color="primary" />
              <Typography variant="h6">Mensagens</Typography>
            </Stack>
            <FormControl size="small" className="min-w-44">
              <InputLabel>Status</InputLabel>
              <Select
                label="Status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              >
                <MenuItem value="all">Todas</MenuItem>
                <MenuItem value="sent">Enviadas</MenuItem>
                <MenuItem value="scheduled">Agendadas</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<Add />}
              disabled={!connectionId || contacts.length === 0}
              onClick={openCreate}
            >
              Nova mensagem
            </Button>
          </Stack>

          {error && <Alert severity="error">{error.message}</Alert>}

          {!connectionId ? (
            <EmptyState
              title="Selecione uma conexão"
              description="As mensagens pertencem à conexão escolhida."
            />
          ) : contacts.length === 0 ? (
            <EmptyState
              title="Cadastre contatos"
              description="É necessário ter contatos na conexão para criar mensagens."
            />
          ) : messages.length === 0 ? (
            <EmptyState
              title="Nenhuma mensagem"
              description="Crie envios fake imediatos ou agendados para contatos específicos."
              action={
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                  Criar mensagem
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Mensagem</TableCell>
                    <TableCell>Contatos</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Disparo</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {messages.map((message) => (
                    <TableRow key={message.id} hover>
                      <TableCell className="max-w-md">
                        <Typography variant="body2" className="line-clamp-2">
                          {message.body}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {message.contactIds
                          .map((id) => contactNameById.get(id) ?? 'Contato removido')
                          .join(', ')}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={message.status === 'sent' ? 'success' : 'warning'}
                          icon={message.status === 'sent' ? <MarkEmailReadOutlined /> : <ScheduleOutlined />}
                          label={message.status === 'sent' ? 'Enviada' : 'Agendada'}
                        />
                      </TableCell>
                      <TableCell>{formatTimestamp(message.scheduledAt)}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => openEdit(message)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir">
                          <IconButton size="small" color="error" onClick={() => void remove(message)}>
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </Stack>
      </CardContent>

      <EntityDialog
        open={dialogOpen}
        title={editing ? 'Editar mensagem' : 'Nova mensagem'}
        submitLabel={editing ? 'Salvar' : 'Criar'}
        fields={[
          {
            name: 'body',
            label: 'Mensagem',
            value: body,
            required: true,
            multiline: true,
            onChange: setBody,
          },
        ]}
        onClose={() => setDialogOpen(false)}
        onSubmit={save}
      >
        <FormControlLabel
          control={<Checkbox checked={scheduled} onChange={(event) => setScheduled(event.target.checked)} />}
          label="Agendar mensagem"
        />
        {scheduled && (
          <FormControl fullWidth>
            <input
              className="rounded-md border border-stone-300 px-3 py-4 text-base"
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              required
            />
          </FormControl>
        )}
        <Typography variant="subtitle2">Contatos</Typography>
        <FormGroup className="max-h-52 overflow-auto rounded-md border border-stone-200 p-2">
          {contacts.map((contact) => (
            <FormControlLabel
              key={contact.id}
              control={
                <Checkbox
                  checked={contactIds.includes(contact.id)}
                  onChange={() => toggleContact(contact.id)}
                />
              }
              label={`${contact.name} - ${contact.phone}`}
            />
          ))}
        </FormGroup>
      </EntityDialog>
    </Card>
  );
};
