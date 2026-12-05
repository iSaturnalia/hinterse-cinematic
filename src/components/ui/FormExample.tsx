'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ActionButton, SelectField, TextAreaField, TextField } from './Elements';

type FormExampleProps = {
  paint?: string | null;
  onDetachPaint?: () => void;
};

const defaultVehicle = 'undecided';

export default function FormExample({ paint, onDetachPaint }: FormExampleProps = {}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [complete, setComplete] = useState(false);
  const [vehicle, setVehicle] = useState(defaultVehicle);

  useEffect(() => { setComplete(false); }, [paint]);

  function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    const name = fields.namedItem('name') as HTMLInputElement;
    const email = fields.namedItem('email') as HTMLInputElement;
    const next: Record<string, string> = {};

    if (!name.value.trim()) next.name = 'Bitte gib Deinen Namen ein.';
    if (!email.value.trim()) next.email = 'Bitte gib Deine E-Mail-Adresse ein.';
    else if (email.validity.typeMismatch) next.email = 'Bitte prüfe Deine E-Mail-Adresse.';

    setErrors(next);
    setComplete(!Object.keys(next).length);
    if (next.name) name.focus();
    else if (next.email) email.focus();
  }

  function edit(field: string) {
    setComplete(false);
    setErrors(current => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  return (
    <form method="dialog" className="hs-form" noValidate onSubmit={validate} onReset={() => {
      setErrors({});
      setComplete(false);
      setVehicle(defaultVehicle);
    }}>
      <p className="hs-demo-note">Formulardemo · Keine Datenübertragung. Nutze bitte Testdaten.</p>
      <noscript><p className="hs-field-hint">Die lokale Formularprüfung benötigt JavaScript.</p></noscript>
      <div className="hs-form-grid">
        <TextField id="demo-name" name="name" label="Dein Name *" required autoComplete="off" maxLength={120} error={errors.name} onChange={() => edit('name')} />
        <TextField id="demo-email" name="email" label="Deine E-Mail-Adresse *" type="email" required autoComplete="off" maxLength={254} error={errors.email} onChange={() => edit('email')} />
      </div>
      <div className="hs-form-grid">
        <SelectField id="demo-vehicle" name="vehicle" label="Dein Fahrzeug" value={paint ? 'porsche' : vehicle} onChange={event => {
          const next = event.currentTarget.value;
          setVehicle(next);
          setComplete(false);
          if (paint && next !== 'porsche') onDetachPaint?.();
        }}>
          <option value="undecided">Noch offen</option>
          <option value="porsche">Porsche 911 GT3 RS</option>
          <option value="bmw">BMW M4 Competition G82</option>
          <option value="mercedes">Mercedes-AMG GT Black Series</option>
          <option value="audi">Audi RS 6 Avant C8</option>
        </SelectField>
        {paint && <TextField id="demo-paint" name="paint" label="Lackierung" value={paint} readOnly />}
      </div>
      <TextAreaField id="demo-vision" name="vision" label="Deine Projektbeschreibung" hint="Optional. Maximal 500 Zeichen." maxLength={500} rows={4} onChange={() => setComplete(false)} />
      <div className="hs-form-actions">
        <ActionButton type="submit" variant="outline">Demo prüfen</ActionButton>
        <button type="reset" className="hs-reset">Eingaben leeren</button>
      </div>
      <div className="hs-form-status" role="status">
        {complete ? 'Eingaben geprüft. Nichts wurde gesendet oder gespeichert.' : Object.keys(errors).length ? 'Bitte korrigiere die markierten Felder.' : '* Pflichtfelder für diese lokale Prüfung.'}
      </div>
    </form>
  );
}
