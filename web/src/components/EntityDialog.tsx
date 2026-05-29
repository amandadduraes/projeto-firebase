import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { FormEvent, ReactNode, useEffect, useState } from 'react';

type Field = {
  name: string;
  label: string;
  value: string;
  type?: string;
  multiline?: boolean;
  placeholder?: string;
  required?: boolean;
  onChange: (value: string) => void;
};

type EntityDialogProps = {
  open: boolean;
  title: string;
  submitLabel: string;
  fields: Field[];
  children?: ReactNode;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
};

export const EntityDialog = ({
  open,
  title,
  submitLabel,
  fields,
  children,
  onClose,
  onSubmit,
}: EntityDialogProps) => {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setSubmitting(false);
    }
  }, [open]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await onSubmit();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack component="form" id={`${title}-form`} spacing={2} className="pt-2" onSubmit={submit}>
          {fields.map((field) => (
            <TextField
              key={field.name}
              label={field.label}
              value={field.value}
              type={field.type}
              multiline={field.multiline}
              minRows={field.multiline ? 4 : undefined}
              placeholder={field.placeholder}
              required={field.required}
              onChange={(event) => field.onChange(event.target.value)}
              fullWidth
            />
          ))}
          {children}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" form={`${title}-form`} variant="contained" disabled={submitting}>
          {submitting ? 'Salvando...' : submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
