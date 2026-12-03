'use client';
import { useState } from 'react';
// Password box with Show/Hide, and no phone auto-capitalize / auto-correct (those silently change what is typed).
export default function PwField({ label, name, autoComplete, minLength, autoFocus }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="lbl">{label}</label>
      <div className="relative">
        <input name={name} type={show ? 'text' : 'password'} className="inp pr-16" required minLength={minLength} autoComplete={autoComplete} autoFocus={autoFocus} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <button type="button" onClick={() => setShow((x) => !x)} className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1.5 text-xs font-semibold text-brand">{show ? 'Hide' : 'Show'}</button>
      </div>
    </div>
  );
}
