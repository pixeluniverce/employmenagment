'use client';
export default function Err({ reset }) {
  return (<div className="card mt-6 text-center"><h1 className="mb-2 text-lg font-semibold text-red-700">Something went wrong</h1><p className="mb-4 text-sm text-slate-600">Please try again. If it keeps happening, tell the admin.</p><button className="btn" onClick={() => reset()}>Try again</button></div>);
}
