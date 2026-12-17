import { useEffect, useState } from 'react';
import { Textarea } from '@/components/forms/Textarea';
import { Button, type ButtonVariant } from './Button';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** Receives the reason when `requireReason` is set. */
  onConfirm: (reason: string) => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  variant?: ButtonVariant;
  loading?: boolean;
  /** Shows a mandatory reason box (e.g. when rejecting). */
  requireReason?: boolean;
  reasonLabel?: string;
}

/** Confirmation for important actions: approve, reject, activate/deactivate, delete. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'primary',
  loading,
  requireReason,
  reasonLabel = 'Reason',
}: ConfirmDialogProps) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (open) {
      setReason('');
      setTouched(false);
    }
  }, [open]);

  const reasonError = requireReason && touched && reason.trim().length < 5 ? 'Please enter at least 5 characters' : undefined;

  const submit = () => {
    setTouched(true);
    if (requireReason && reason.trim().length < 5) return;
    void onConfirm(reason.trim());
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      dismissible={!loading}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={variant} onClick={submit} loading={loading} data-autofocus={!requireReason || undefined}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm text-slate-600">{message}</div>
      {requireReason && (
        <Textarea
          className="mt-4"
          label={reasonLabel}
          required
          rows={3}
          value={reason}
          onChange={e => setReason(e.target.value)}
          onBlur={() => setTouched(true)}
          error={reasonError}
          placeholder="This will be shared with the user"
        />
      )}
    </Modal>
  );
}
