'use client';
import { useEffect, useState } from 'react';
// "Install app": native prompt on Android / Chrome / Edge desktop; step-by-step tip on iPhone / iPad.
export default function InstallButton({ className = 'btn', label = 'Install app' }) {
  const [ev, setEv] = useState(null), [ios, setIos] = useState(false), [done, setDone] = useState(false), [tip, setTip] = useState(false);
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setEv(e); };
    window.addEventListener('beforeinstallprompt', h);
    window.addEventListener('appinstalled', () => setDone(true));
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) setDone(true);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  if (done || (!ev && !ios)) return null;
  return (
    <div className="relative">
      <button type="button" className={className} onClick={() => { if (ev) { ev.prompt(); setEv(null); } else setTip((x) => !x); }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" /></svg>{label}
      </button>
      {tip && <div className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 text-left text-sm text-slate-700 shadow-lg">On iPhone / iPad: tap the <b>Share</b> button in Safari, then choose <b>Add to Home Screen</b>.</div>}
    </div>
  );
}
