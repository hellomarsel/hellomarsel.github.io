import { Field as FieldPrimitive } from '@base-ui/react/field';

// Base UI field primitives, styled by the shared contact form surface.
export function Field({ className, ...props }: FieldPrimitive.Root.Props) {
  return <FieldPrimitive.Root data-slot="field" className={className ?? 'contact-field'} {...props} />;
}
export function FieldLabel(props: FieldPrimitive.Label.Props) { return <FieldPrimitive.Label data-slot="field-label" {...props} />; }
export function FieldDescription(props: FieldPrimitive.Description.Props) { return <FieldPrimitive.Description data-slot="field-description" {...props} />; }
export function FieldError(props: FieldPrimitive.Error.Props) { return <FieldPrimitive.Error data-slot="field-error" {...props} />; }
export function FieldItem(props: FieldPrimitive.Item.Props) { return <FieldPrimitive.Item data-slot="field-item" {...props} />; }
export function FieldControl(props: FieldPrimitive.Control.Props) { return <FieldPrimitive.Control {...props} />; }
export function FieldValidity(props: FieldPrimitive.Validity.Props) { return <FieldPrimitive.Validity {...props} />; }
