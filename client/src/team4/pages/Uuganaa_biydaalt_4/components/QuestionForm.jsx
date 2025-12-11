import { useState } from 'react';
import { uploadImage, addQuestion } from '../api/questions.js';

export default function QuestionForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', school_name: '', message: '', picture: '' });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onFileChange = e => {
    const f = e.target.files?.[0] || null;
    setFile(f);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setOk('');
    try {
      let pictureUrl = form.picture?.trim() || '';
      if (file) {
        const res = await uploadImage(file);
        if (!res?.success) throw new Error('Image upload failed');
        pictureUrl = res.result?.url || res.result?.secure_url || '';
      }

      const payload = { ...form, picture: pictureUrl };
      const created = await addQuestion(payload);
      if (!created?.success) throw new Error(created?.message || 'Submit failed');
      setOk('Амжилттай илгээлээ.');
      setForm({ name: '', email: '', school_name: '', message: '', picture: '' });
      setFile(null);
      if (onSuccess) onSuccess(created.data);
    } catch (err) {
      setError(err?.message || 'Алдаа гарлаа');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.row}>
        <label style={styles.label}>Нэр</label>
        <input style={styles.input} name="name" value={form.name} onChange={onChange} required />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>И-мэйл</label>
        <input style={styles.input} type="email" name="email" value={form.email} onChange={onChange} required />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Сургууль</label>
        <input style={styles.input} name="school_name" value={form.school_name} onChange={onChange} />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Зураг файл</label>
        <input style={styles.input} type="file" accept="image/*" onChange={onFileChange} />
      </div>
      <div style={styles.row}>
        <label style={styles.label}>Зургийн URL (сонголт)</label>
        <input style={styles.input} name="picture" value={form.picture} onChange={onChange} placeholder="Хэрэв файлгүй бол URL" />
      </div>
      <div style={{...styles.row, alignItems: 'flex-start'}}>
        <label style={styles.label}>Мессеж</label>
        <textarea style={{...styles.input, height: 100}} name="message" value={form.message} onChange={onChange} required />
      </div>

      {error && <div style={styles.error}>{error}</div>}
      {ok && <div style={styles.ok}>{ok}</div>}

      <button type="submit" disabled={submitting} style={styles.button}>
        {submitting ? 'Илгээж байна…' : 'Илгээх'}
      </button>
    </form>
  );
}

const styles = {
  form: { maxWidth: 560, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 },
  row: { display: 'flex', gap: 12, alignItems: 'center' },
  label: { width: 140, fontWeight: 600 },
  input: { flex: 1, padding: '8px 10px', border: '1px solid #ddd', borderRadius: 6 },
  button: { padding: '10px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' },
  error: { color: '#b91c1c', background: '#fee2e2', padding: 8, borderRadius: 6 },
  ok: { color: '#065f46', background: '#d1fae5', padding: 8, borderRadius: 6 },
};
