import { useEffect, useState } from 'react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const emptyForm = { name: '', email: '', password: '', role: 'clerk' };

export default function Staff() {
  const { user: me } = useAuth();

  const [staff, setStaff]     = useState([]);
  const [form, setForm]       = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get('/staff');
      setStaff(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (me?.role === 'admin') load(); }, []);

  const flash = (msg) => { setSuccess(msg); setTimeout(() => setSuccess(''), 3000); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(''); setSaving(true);
    try {
      await api.post('/staff', form);
      setForm(emptyForm);
      flash('Staff member created');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create staff member');
    } finally {
      setSaving(false);
    }
  };

  const update = async (id, changes, msg) => {
    setError('');
    try {
      await api.patch(`/staff/${id}`, changes);
      flash(msg);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const resetPassword = async (member) => {
    const password = window.prompt(`New password for ${member.name} (min 8 characters):`);
    if (!password) return;
    setError('');
    try {
      await api.patch(`/staff/${member.id}/password`, { password });
      flash(`Password reset for ${member.name}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed');
    }
  };

  // Non-admins never see this page (the backend also rejects them with 403)
  if (me?.role !== 'admin') {
    return <p style={{ padding: 24 }}>You need admin access to manage staff.</p>;
  }

  return (
    <div style={{ padding: 24, maxWidth: 900 }}>
      <h1>Staff Management</h1>

      {error   && <div role="alert" style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 6, margin: '12px 0' }}>{error}</div>}
      {success && <div style={{ background: '#dcfce7', color: '#166534', padding: 10, borderRadius: 6, margin: '12px 0' }}>{success}</div>}

      <h2>Add staff member</h2>
      <form onSubmit={handleCreate} style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr', marginBottom: 32 }}>
        <input name="name"     placeholder="Full name"           value={form.name}     onChange={handleChange} required />
        <input name="email"    placeholder="Email" type="email"  value={form.email}    onChange={handleChange} required />
        <input name="password" placeholder="Temporary password (8+ characters)" type="password"
               value={form.password} onChange={handleChange} minLength={8} required />
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="clerk">Clerk — can work with customers, applications, invoices</option>
          <option value="admin">Admin — can also manage staff</option>
        </select>
        <button type="submit" disabled={saving} style={{ gridColumn: '1 / -1' }}>
          {saving ? 'Creating…' : 'Create staff member'}
        </button>
      </form>

      <h2>Current staff</h2>
      {loading ? <p>Loading…</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
              <th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => {
              const isMe = s.id === me.id;
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0', opacity: s.is_active ? 1 : 0.5 }}>
                  <td>{s.name}{isMe && ' (you)'}</td>
                  <td>{s.email}</td>
                  <td>
                    <select
                      value={s.role}
                      disabled={isMe}
                      onChange={(e) => update(s.id, { role: e.target.value }, `${s.name} is now ${e.target.value}`)}
                    >
                      <option value="clerk">clerk</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{s.is_active ? 'Active' : 'Deactivated'}</td>
                  <td style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={() => resetPassword(s)}>Reset password</button>
                    {!isMe && (
                      <button
                        type="button"
                        onClick={() => update(s.id, { is_active: !s.is_active },
                          s.is_active ? `${s.name} deactivated` : `${s.name} reactivated`)}
                      >
                        {s.is_active ? 'Deactivate' : 'Reactivate'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}