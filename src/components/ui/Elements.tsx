import type { AnchorHTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

export function Icon({ name, className = '' }: { name: 'arrow' | 'menu' | 'close' | 'plus' | 'minus' | 'check' | 'chevron'; className?: string }) {
  const paths = {
    arrow: <path d="M5 19 19 5M6 5h13v13" />,
    menu: <path d="M3 7h18M3 12h18M3 17h18" />,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    plus: <path d="M12 4v16M4 12h16" />,
    minus: <path d="M4 12h16" />,
    check: <path d="m4 12 5 5L20 6" />,
    chevron: <path d="m8 4 8 8-8 8" />,
  };
  return <svg className={`hs-icon ${className}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{paths[name]}</svg>;
}

export function ActionLink({ children, className = '', variant = 'text', ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: 'text' | 'outline' }) {
  return <a className={`hs-action hs-action--${variant} ${className}`} {...props}><span>{children}</span><Icon name="arrow" /></a>;
}

export function ActionButton({ children, className = '', variant = 'text', busy = false, disabled, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'text' | 'outline'; busy?: boolean }) {
  return <button type={type} className={`hs-action hs-action--${variant} ${className}`} disabled={disabled || busy} aria-busy={busy || undefined} {...props}><span>{children}</span>{busy ? <span className="hs-busy" aria-hidden="true" /> : <Icon name="arrow" />}</button>;
}

export function SectionIndex({ index, children }: { index: string; children: ReactNode }) {
  return <p className="hs-index"><span>{index}</span><span aria-hidden="true">/</span>{children}</p>;
}

export function Toggle({ children, checked, onChange, disabled = false }: { children: ReactNode; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  return <button type="button" className="hs-toggle-row" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)}><span>{children}</span><span className="hs-switch" aria-hidden="true"><i /></span></button>;
}

type FieldInfo = { id: string; label: string; hint?: string; error?: string };
function description(info: FieldInfo) { return [info.hint && `${info.id}-hint`, info.error && `${info.id}-error`].filter(Boolean).join(' ') || undefined; }
function FieldFrame({ id, label, hint, error, children }: FieldInfo & { children: ReactNode }) {
  return <div className={`hs-field ${error ? 'hs-field--error' : ''}`}><label htmlFor={id}>{label}</label>{children}{hint && <p id={`${id}-hint`} className="hs-field-hint">{hint}</p>}{error && <p id={`${id}-error`} className="hs-field-error"><span aria-hidden="true">!</span> {error}</p>}</div>;
}
export function TextField({ id, label, hint, error, ...props }: FieldInfo & InputHTMLAttributes<HTMLInputElement>) {
  return <FieldFrame {...{ id, label, hint, error }}><input {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={description({ id, label, hint, error })} /></FieldFrame>;
}
export function SelectField({ id, label, hint, error, children, ...props }: FieldInfo & SelectHTMLAttributes<HTMLSelectElement>) {
  return <FieldFrame {...{ id, label, hint, error }}><select {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={description({ id, label, hint, error })}>{children}</select></FieldFrame>;
}
export function TextAreaField({ id, label, hint, error, ...props }: FieldInfo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <FieldFrame {...{ id, label, hint, error }}><textarea {...props} id={id} aria-invalid={Boolean(error)} aria-describedby={description({ id, label, hint, error })} /></FieldFrame>;
}
