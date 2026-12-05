'use client';

import { useState } from 'react';
import { ActionButton, Toggle } from './Elements';

export default function ControlExamples() {
  const [light, setLight] = useState(false), [finish, setFinish] = useState('metallic');
  return <div className="hs-controls-demo">
    <fieldset className="hs-radio-group"><legend>Lackfinish</legend><div>{[{ label: 'Metallic', value: 'metallic' }, { label: 'Satin', value: 'satin' }].map(item => <label key={item.value}><input type="radio" name="sample-finish" value={item.value} checked={finish === item.value} onChange={() => setFinish(item.value)} /><span>{item.label}</span></label>)}</div></fieldset>
    <Toggle checked={light} onChange={setLight}>Scheinwerfer · Schalterdemo</Toggle>
    <Toggle checked={false} onChange={() => {}} disabled>Sound · nicht verfügbar</Toggle>
    <details className="hs-disclosure"><summary>Material & Oberfläche <span aria-hidden="true">+</span></summary><p>Auswahl und Schalter zeigen die Bedienzustände des Gestaltungssystems.</p></details>
    <p className="hs-sample-label">DEAKTIVIERT / LADEZUSTAND</p>
    <div className="hs-state-actions"><ActionButton disabled>Nicht verfügbar</ActionButton><ActionButton busy>Wird geladen</ActionButton></div>
  </div>;
}
