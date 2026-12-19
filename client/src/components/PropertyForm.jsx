import { useState } from 'react';
import { api } from '../api.js';
import { useToast } from '../context.jsx';
import { Field, Modal } from './ui.jsx';
import { AMENITY_SUGGESTIONS, PROPERTY_TYPES } from '../utils.js';

const blank = { title: '', description: '', location: '', address: '', price: '', bedrooms: 1, bathrooms: 1, areaSqFt: '', propertyType: 'Apartment', amenities: [], images: [], available: true };

export default function PropertyForm({ property, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(property ? { ...blank, ...property, areaSqFt: property.areaSqFt ?? '' } : blank);
  const [keywords, setKeywords] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [upBusy, setUpBusy] = useState(false);
  const [error, setError] = useState('');
  const [aiError, setAiError] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const toggleAmenity = (a) => setF((s) => ({ ...s, amenities: s.amenities.includes(a) ? s.amenities.filter((x) => x !== a) : [...s.amenities, a] }));
  const [custom, setCustom] = useState('');

  async function generate() {
    setAiBusy(true); setAiError('');
    try {
      const d = await api.post('/ai/description', {
        keywords,
        title: f.title || undefined, location: f.location || undefined, propertyType: f.propertyType,
        bedrooms: f.bedrooms === '' ? undefined : Number(f.bedrooms), price: f.price === '' ? undefined : Number(f.price),
      });
      setF((s) => ({ ...s, description: d.description }));
      toast('Description written. Edit it as you like.');
    } catch (e) { setAiError(e.message); } finally { setAiBusy(false); }
  }

  async function onFiles(e) {
    const files = e.target.files;
    if (!files.length) return;
    setUpBusy(true); setError('');
    try { const d = await api.upload(files); setF((s) => ({ ...s, images: [...s.images, ...d.urls].slice(0, 8) })); }
    catch (err) { setError(err.message); } finally { setUpBusy(false); e.target.value = ''; }
  }
  function addUrl() {
    const u = imgUrl.trim();
    if (!/^https?:\/\//.test(u)) return setError('Image links must start with http:// or https://');
    setError(''); setF((s) => ({ ...s, images: [...s.images, u].slice(0, 8) })); setImgUrl('');
  }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    const body = { ...f, price: Number(f.price), bedrooms: Number(f.bedrooms), bathrooms: Number(f.bathrooms), areaSqFt: f.areaSqFt === '' ? undefined : Number(f.areaSqFt) };
    ['_id', 'landlord', 'createdAt', 'updatedAt', 'requestCounts'].forEach((k) => delete body[k]);
    try {
      const d = property ? await api.put(`/properties/${property._id}`, body) : await api.post('/properties', body);
      toast(property ? 'Changes saved.' : 'Property published.');
      onSaved(d.property); onClose();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <Modal title={property ? 'Edit property' : 'Add a property'} onClose={onClose} wide>
      <form onSubmit={submit} className="stack">
        <Field label="Title"><input required minLength={3} maxLength={120} value={f.title} onChange={set('title')} placeholder="Sunlit two-bedroom near the lake" /></Field>
        <div className="two">
          <Field label="City"><input required value={f.location} onChange={set('location')} placeholder="Kochi" /></Field>
          <Field label="Street or building"><input value={f.address || ''} onChange={set('address')} /></Field>
        </div>
        <div className="four">
          <Field label="Rent (₹/month)"><input type="number" required min="0" value={f.price} onChange={set('price')} /></Field>
          <Field label="Bedrooms"><input type="number" min="0" max="10" value={f.bedrooms} onChange={set('bedrooms')} /></Field>
          <Field label="Bathrooms"><input type="number" min="0" max="10" value={f.bathrooms} onChange={set('bathrooms')} /></Field>
          <Field label="Area (sq ft)"><input type="number" min="0" value={f.areaSqFt} onChange={set('areaSqFt')} /></Field>
        </div>
        <Field label="Home type"><select value={f.propertyType} onChange={set('propertyType')}>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>

        <fieldset className="chipset"><legend className="label">Amenities</legend>
          {[...new Set([...AMENITY_SUGGESTIONS, ...f.amenities])].map((a) => <label key={a} className={f.amenities.includes(a) ? 'on' : ''}><input type="checkbox" checked={f.amenities.includes(a)} onChange={() => toggleAmenity(a)} />{a}</label>)}
          <span className="inline-add">
            <input value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); const v = custom.trim(); if (v && !f.amenities.includes(v)) toggleAmenity(v); setCustom(''); } }} placeholder="Add another" aria-label="Add another amenity" maxLength={40} />
          </span>
        </fieldset>

        <div className="ai-box">
          <Field label="Describe it in a few keywords" hint="We’ll draft the description with Gemini using these and the details above.">
            <input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="quiet street, morning light, near metro, teak floors" />
          </Field>
          <button type="button" className="btn copper pill-btn" onClick={generate} disabled={aiBusy || !keywords.trim()}>{aiBusy ? 'Writing…' : f.description ? 'Rewrite with AI' : 'Write with AI'}</button>
          {aiError && <p className="err" role="alert">{aiError}</p>}
        </div>
        <Field label="Description" hint={`${f.description.length}/2000. You can edit the generated text.`}>
          <textarea rows={6} maxLength={2000} value={f.description} onChange={set('description')} />
        </Field>

        <div>
          <span className="label">Photos (up to 8)</span>
          <div className="thumbs-edit">
            {f.images.map((src, i) => (
              <figure key={src + i}><img src={src} alt={`Photo ${i + 1}`} /><button type="button" onClick={() => setF((s) => ({ ...s, images: s.images.filter((_, j) => j !== i) }))} aria-label={`Remove photo ${i + 1}`}>Remove</button></figure>
            ))}
          </div>
          <div className="row wrapit">
            <label className="btn ghost sm file">{upBusy ? 'Uploading…' : 'Upload photos'}<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onFiles} disabled={upBusy || f.images.length >= 8} /></label>
            <input className="grow" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="…or paste an image link" aria-label="Image link" />
            <button type="button" className="btn ghost sm" onClick={addUrl} disabled={!imgUrl.trim()}>Add link</button>
          </div>
        </div>

        <label className="check"><input type="checkbox" checked={f.available} onChange={(e) => setF({ ...f, available: e.target.checked })} /> Available to rent (shown in public listings)</label>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost pill-btn" onClick={onClose}>Cancel</button>
          <button className="btn copper pill-btn" disabled={busy}>{busy ? 'Saving…' : property ? 'Save changes' : 'Publish property'}</button>
        </div>
      </form>
    </Modal>
  );
}
