import { Typography } from '@mui/material';
import { ReactNode } from 'react';

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className="rounded-md border border-dashed border-stone-300 bg-white p-8 text-center">
    <Typography variant="h6">{title}</Typography>
    <Typography color="text.secondary" className="mx-auto mt-2 max-w-md">
      {description}
    </Typography>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
