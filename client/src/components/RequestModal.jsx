import { useState } from 'react';
import { Field, Modal } from './ui.jsx';
import { api } from '../api.js';
import { useToast } from '../context.jsx';
import { money } from '../utils.js';

export default function RequestModal({ property, onClose, onDone }) {
  const toast = useToast();
  const [message, setMessage] = useState('');
  const [moveInDate, setMoveInDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const body = { propertyId: property._id, message };
      if (moveInDate) body.moveInDate = moveInDate;
      await api.post('/requests', body);
      toast(`Request sent for ${property.title}.`);
      onDone(property._id);
      onClose();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Request this home" onClose={onClose}>
      <p className="muted">{property.title} · {money(property.price)}/month</p>
      <form onSubmit={submit} className="stack">
        <Field label="Preferred move-in date"><input type="date" min={today} value={moveInDate} onChange={(e) => setMoveInDate(e.target.value)} /></Field>
        <Field label="Message to the landlord" hint={`${message.length}/600`}>
          <textarea rows={4} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Introduce yourself and say when you’d like to visit." />
        </Field>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost pill-btn" onClick={onClose}>Cancel</button>
          <button className="btn copper pill-btn" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</button>
        </div>
      </form>
    </Modal>
  );
}
