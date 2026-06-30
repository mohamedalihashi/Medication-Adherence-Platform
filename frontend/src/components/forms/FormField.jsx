import * as React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/**
 * Reusable labelled input field with error display.
 * Works with react-hook-form's register() spread onto the field.
 */
const FormField = React.forwardRef(({ label, name, error, className, children, ...inputProps }, ref) => (
  <div className={cn('space-y-1.5', className)}>
    {label && <Label htmlFor={name}>{label}</Label>}
    {children || <Input id={name} name={name} ref={ref} {...inputProps} />}
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
));

FormField.displayName = 'FormField';

export default FormField;
