import { useEffect } from 'react';
import { Button } from '@/shared/ui';
import type { Notification } from '../types';

interface ToastProps {
  notification: Notification;
  durationMs?: number;
  onClose: (id: string) => void;
}

export function Toast({ notification, durationMs = 6000, onClose }: ToastProps) {
  const { id, tone, title, body } = notification;

  useEffect(() => {
    const timer = setTimeout(() => onClose(id), durationMs);
    return () => clearTimeout(timer);
  }, [id, durationMs, onClose]);

  return (
    <li className={`toast tone-${tone}`}>
      <div>
        <strong>{title}</strong>
        <p>{body}</p>
      </div>
      <Button variant="quiet" onClick={() => onClose(id)}>
        Close
      </Button>
    </li>
  );
}
