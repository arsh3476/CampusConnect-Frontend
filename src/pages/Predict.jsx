import { useState } from 'react';
const ML_URL = (import.meta.env.VITE_ML_URL || 'http://localhost:8000').replace(/\/$/, '');
const emptyForm = { cgpa: '8.2', internships: '2', projects: '4', coding_score: '75' };
function readError(data) {
  if (Array.isArray(data.detail)) return data.detail.map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`).join(' | ');
  return data.detail || data.error || 'Something went wrong';
}
export default function Predict() {
  const [form, setForm] = useState(emptyForm); const [result, setResult] = useState(null);
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const [slow, setSlow] = useState(false);
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function handleSubmit(e) {
    e.preventDefault(); setError(''); setResult(null);
    if (Object.values(form).some((v) => v === '')) { setError('Please fill every field'); return; }
    setLoading(true); const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      const res = await fetch(`${ML_URL}/predict`, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cgpa: Number(form.cgpa), internships: Number(form.internships), projects: Number(form.projects), coding_score: Number(form.coding_score) }) });
      const data = await res.json(); if (!res.ok) throw new Error(readError(data)); setResult(data);
    } catch (err) { setError(err.message === 'Failed to fetch' ? `Could not reach the ML service at ${ML_URL}. Is it running?` : err.message); }
    finally { clearTimeout(slowTimer); setSlow(false); setLoading(false); }
  }
  const percent = result ? Math.round(result.placed_probability * 100) : 0;
  return <main className="container">
    <h1>Placement Predictor</h1>
    <p className="muted">Demo only. This model uses synthetic data and must never be used to make real decisions about people.</p>
    <form className="form" onSubmit={handleSubmit}>
      <label>CGPA (0 to 10)<input type="number" min="0" max="10" step="0.1" name="cgpa" value={form.cgpa} onChange={handleChange} required /></label>
      <label>Internships (0 to 5)<input type="number" min="0" max="5" step="1" name="internships" value={form.internships} onChange={handleChange} required /></label>
      <label>Projects (0 to 12)<input type="number" min="0" max="12" step="1" name="projects" value={form.projects} onChange={handleChange} required /></label>
      <label>Coding score (0 to 100)<input type="number" min="0" max="100" step="0.1" name="coding_score" value={form.coding_score} onChange={handleChange} required /></label>
      <button type="submit" disabled={loading}>{loading ? 'Predicting...' : 'Predict'}</button>
    </form>
    {loading && slow && <p className="muted">Waking up the server (free hosting sleeps when idle). This can take up to a minute...</p>}
    {error && <p role="alert" className="error">{error}</p>}
    {result && <article className="card result"><h2>{percent}% chance: {result.label}</h2><div className="bar"><div className="bar-fill" style={{ width: `${percent}%` }} /></div><p className="muted">Answered by model {result.model_version}</p></article>}
  </main>;
}
