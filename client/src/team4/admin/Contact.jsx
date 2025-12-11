import { useEffect, useMemo, useState } from 'react';
import {
  getQuestions,
  updateQuestion,
  deleteQuestion,
} from '../pages/Uuganaa_biydaalt_4/api/questions';
import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function AdminQuestionsTable() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [editing, setEditing] = useState({});

  const sorted = useMemo(() => {
    return [...rows].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [rows]);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getQuestions();
        if (res?.success && Array.isArray(res.data)) {
          if (alive) setRows(res.data);
        } else {
          throw new Error(res?.message || 'Failed to fetch');
        }
      } catch (e) {
        if (alive) setError(e?.message || 'Алдаа гарлаа');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  function startEdit(row) {
    setEditing(prev => ({ ...prev, [row._id]: { ...row } }));
  }

  function cancelEdit(id) {
    setEditing(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function onEditChange(id, field, value) {
    setEditing(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  }

  async function saveRow(id) {
    const edited = editing[id];
    if (!edited) return;
    setSavingId(id);
    try {
      const payload = {
        name: edited.name,
        email: edited.email,
        school_name: edited.school_name,
        picture: edited.picture,
        message: edited.message,
      };
      const res = await updateQuestion(id, payload);
      if (!res?.success) throw new Error(res?.message || 'Save failed');
      setRows(prev => prev.map(r => (r._id === id ? res.data : r)));
      cancelEdit(id);
    } catch (e) {
      alert(e?.message || 'Хадгалах үед алдаа гарлаа');
    } finally {
      setSavingId(null);
    }
  }

  async function removeRow(id) {
    if (!confirm('Энэ асуултыг устгах уу?')) return;
    try {
      const res = await deleteQuestion(id);
      if (!res?.success) throw new Error(res?.message || 'Delete failed');
      setRows(prev => prev.filter(r => r._id !== id));
    } catch (e) {
      alert(e?.message || 'Устгах үед алдаа гарлаа');
    }
  }

  return (
    <div className='bg-[#f3f7fb] min-h-screen'>
      <Topbar />

      <div className='flex pt-14'>
        <Sidebar />
        <div className='flex-1 ml-64 px-8 py-8 max-w-[1200px] overflow-auto'>
          {error && <div style={styles.error}>{error}</div>}
          {loading ? (
            <div>Түр хүлээнэ үү…</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th>Нэр</th>
                    <th>И-мэйл</th>
                    <th>Сургууль</th>
                    <th>Зураг</th>
                    <th>Мессеж</th>
                    <th>Үйлдэл</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map(row => {
                    const isEditing = !!editing[row._id];
                    const e = editing[row._id] || row;
                    return (
                      <tr key={row._id}>
                        <td>
                          {isEditing ? (
                            <input
                              value={e.name || ''}
                              onChange={ev =>
                                onEditChange(row._id, 'name', ev.target.value)
                              }
                              style={styles.input}
                            />
                          ) : (
                            row.name
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              value={e.email || ''}
                              onChange={ev =>
                                onEditChange(row._id, 'email', ev.target.value)
                              }
                              style={styles.input}
                            />
                          ) : (
                            row.email
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              value={e.school_name || ''}
                              onChange={ev =>
                                onEditChange(
                                  row._id,
                                  'school_name',
                                  ev.target.value
                                )
                              }
                              style={styles.input}
                            />
                          ) : (
                            row.school_name
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              value={e.picture || ''}
                              onChange={ev =>
                                onEditChange(
                                  row._id,
                                  'picture',
                                  ev.target.value
                                )
                              }
                              style={styles.input}
                              placeholder='Зургийн URL'
                            />
                          ) : row.picture ? (
                            <img
                              src={row.picture}
                              alt='pic'
                              style={{
                                width: 48,
                                height: 48,
                                objectFit: 'cover',
                                borderRadius: 6,
                              }}
                            />
                          ) : (
                            '-'
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <textarea
                              value={e.message || ''}
                              onChange={ev =>
                                onEditChange(
                                  row._id,
                                  'message',
                                  ev.target.value
                                )
                              }
                              style={{
                                ...styles.input,
                                width: 280,
                                height: 72,
                              }}
                            />
                          ) : (
                            <span title={row.message}>
                              {row.message?.length > 80
                                ? row.message.slice(0, 80) + '…'
                                : row.message}
                            </span>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {isEditing ? (
                            <>
                              <button
                                disabled={savingId === row._id}
                                onClick={() => saveRow(row._id)}
                                style={styles.btnPrimary}>
                                {savingId === row._id ? 'Хадгалж…' : 'Хадгалах'}
                              </button>{' '}
                              <button
                                onClick={() => cancelEdit(row._id)}
                                style={styles.btnLight}>
                                Болих
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => startEdit(row)}
                                style={styles.btnLight}>
                                Засах
                              </button>{' '}
                              <button
                                onClick={() => removeRow(row._id)}
                                style={styles.btnDanger}>
                                Устгах
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {sorted.length === 0 && !loading && (
                <div style={{ padding: 12 }}>Мэдээлэл алга.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  table: { width: '100%', borderCollapse: 'collapse' },
  input: { padding: '6px 8px', border: '1px solid #ddd', borderRadius: 6 },
  btnLight: {
    padding: '6px 10px',
    border: '1px solid #ddd',
    background: '#fff',
    borderRadius: 6,
    cursor: 'pointer',
  },
  btnPrimary: {
    padding: '6px 10px',
    border: '1px solid #2563eb',
    background: '#2563eb',
    color: '#fff',
    borderRadius: 6,
    cursor: 'pointer',
  },
  btnDanger: {
    padding: '6px 10px',
    border: '1px solid #b91c1c',
    background: '#b91c1c',
    color: '#fff',
    borderRadius: 6,
    cursor: 'pointer',
  },
  error: {
    color: '#b91c1c',
    background: '#fee2e2',
    padding: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
};
