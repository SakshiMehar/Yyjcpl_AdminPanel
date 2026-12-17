import { forwardRef, useId } from 'react';
import { controlClass, FormField, type FieldProps } from './FormField';

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>, FieldProps {}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, required, className, id, rows = 4, ...rest },
  ref,
) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  return (
    <FormField id={textareaId} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error) || undefined}
        className={controlClass(Boolean(error), 'resize-y px-3 py-2.5')}
        {...rest}
      />
    </FormField>
  );
});
