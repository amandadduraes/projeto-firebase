import { Add, DeleteOutline, EditOutlined, PeopleAltOutlined } from '@mui/icons-material';
import {
  Alert,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useMemo, useState } from 'react';
import { useFirestoreList } from '../hooks/useFirestoreList';
import { db } from '../lib/firebase';
import type { Contact } from '../types/domain';
import { EmptyState } from './EmptyState';
import { EntityDialog } from './EntityDialog';

type ContactsPanelProps = {
  userId: string;
  connectionId: string | null;
};

const formatBrazilianPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  const ddd = digits.slice(0, 2);
  const firstPart = digits.length > 10 ? digits.slice(2, 7) : digits.slice(2, 6);
  const secondPart = digits.length > 10 ? digits.slice(7, 11) : digits.slice(6, 10);

  if (digits.length <= 2) return ddd;
  if (!secondPart) return `(${ddd}) ${firstPart}`;
  return `(${ddd}) ${firstPart}-${secondPart}`;
};

export const ContactsPanel = ({ userId, connectionId }: ContactsPanelProps) => {
  const constraints = useMemo(
    () =>
      connectionId
        ? [where('ownerId', '==', userId), where('connectionId', '==', connectionId)]
        : [where('ownerId', '==', '__none__')],
    [connectionId, userId],
  );
  const { data: contacts, error } = useFirestoreList<Contact>('contacts', constraints, 'name');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setDialogOpen(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setName(contact.name);
    setPhone(contact.phone);
    setDialogOpen(true);
  };

  const save = () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    if (!db || !connectionId || !trimmedName || phoneDigits.length < 10) return;

    setDialogOpen(false);

    const formattedPhone = formatBrazilianPhone(phoneDigits);
    const operation = editing
      ? updateDoc(doc(db, 'contacts', editing.id), {
        name: trimmedName,
        phone: formattedPhone,
        updatedAt: serverTimestamp(),
      })
      : addDoc(collection(db, 'contacts'), {
        ownerId: userId,
        connectionId,
        name: trimmedName,
        phone: formattedPhone,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

    void operation.catch(() => {
      window.alert('Não foi possível salvar o contato. Verifique as permissões do Firestore.');
    });
  };

  const remove = async (contact: Contact) => {
    if (!db) return;
    if (!window.confirm(`Excluir o contato "${contact.name}"?`)) return;
    await deleteDoc(doc(db, 'contacts', contact.id));
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={3}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <PeopleAltOutlined color="primary" />
            <Typography variant="h6" className="flex-1">
              Contatos
            </Typography>
            <Tooltip title="Novo contato">
              <span>
                <IconButton color="primary" onClick={openCreate} disabled={!connectionId}>
                  <Add />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>

          {error && <Alert severity="error">{error.message}</Alert>}

          {!connectionId ? (
            <EmptyState
              title="Selecione uma conexão"
              description="Os contatos pertencem à conexão escolhida."
            />
          ) : contacts.length === 0 ? (
            <EmptyState
              title="Nenhum contato"
              description="Cadastre contatos com nome e telefone para enviar mensagens."
              action={
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                  Criar contato
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Nome</TableCell>
                    <TableCell>Telefone</TableCell>
                    <TableCell align="right">Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {contacts.map((contact) => (
                    <TableRow key={contact.id} hover>
                      <TableCell>{contact.name}</TableCell>
                      <TableCell>{contact.phone}</TableCell>
                      <TableCell align="right">
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => openEdit(contact)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Excluir">
                          <IconButton size="small" color="error" onClick={() => void remove(contact)}>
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
        title={editing ? 'Editar contato' : 'Novo contato'}
        submitLabel={editing ? 'Salvar' : 'Criar'}
        fields={[
          {
            name: 'name',
            label: 'Nome',
            value: name,
            required: true,
            onChange: setName,
          },
          {
            name: 'phone',
            label: 'Telefone com DDD',
            value: phone,
            type: 'tel',
            placeholder: '(11) 99999-9999',
            required: true,
            onChange: (value) => setPhone(formatBrazilianPhone(value)),
          },
        ]}
        onClose={() => setDialogOpen(false)}
        onSubmit={save}
      />
    </Card>
  );
};
