import { useCallback, useEffect, useState } from 'react';
import {
  createAward,
  createPartner,
  createPost,
  createTestimonial,
  deleteAward,
  deletePartner,
  deletePost,
  deleteTestimonial,
  getAwards,
  getPartners,
  getPosts,
  getSettings,
  getTestimonials,
  mediaUrl,
  updateAward,
  updatePartner,
  updatePost,
  updateSettings,
  updateTestimonial,
  uploadFile,
} from '../../lib/api';

function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-zinc-700">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-900';

function CrudTable({ columns, rows, emptyLabel, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            {columns.map((col) => (
              <th key={col} className="px-4 py-3">
                {col}
              </th>
            ))}
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id} className="border-b border-zinc-100 last:border-0">
              {row.cells.map((cell, i) => (
                <td key={i} className={`px-4 py-3 ${i === 0 ? 'font-medium' : ''}`}>
                  {cell}
                </td>
              ))}
              <td className="space-x-2 px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => onEdit(row.item)}
                  className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium hover:bg-zinc-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(row.item._id)}
                  className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
          {!rows.length ? (
            <tr>
              <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-zinc-500">
                {emptyLabel}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

const emptyAward = { year: '', count: 'x1', badge: '', title: '', order: 0 };
const emptyPartner = { name: '', logoUrl: '', order: 0 };
const emptyTestimonial = { quote: '', name: '', role: '', photo: '', order: 0 };
const emptyPost = { tag: '', title: '', date: '', image: '', order: 0 };

export function AwardsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyAward);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getAwards();
      setItems(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load awards');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing === 'new') await createAward(payload);
      else await updateAward(editing, payload);
      setEditing(null);
      setForm(emptyAward);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save award');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Awards</h2>
        <button
          type="button"
          onClick={() => {
            setEditing('new');
            setForm({ ...emptyAward, order: items.length + 1 });
          }}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Add Award
        </button>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}
      {!loading ? (
        <CrudTable
          columns={['Title', 'Year', 'Count', 'Order']}
          emptyLabel="No awards yet."
          rows={items.map((item) => ({
            _id: item._id,
            item,
            cells: [item.title, item.year, item.count, item.order],
          }))}
          onEdit={(item) => {
            setEditing(item._id);
            setForm({
              year: item.year || '',
              count: item.count || 'x1',
              badge: item.badge || '',
              title: item.title || '',
              order: item.order ?? 0,
            });
          }}
          onDelete={async (id) => {
            if (!window.confirm('Delete this award?')) return;
            try {
              await deleteAward(id);
              if (editing === id) {
                setEditing(null);
                setForm(emptyAward);
              }
              await load();
            } catch (err) {
              setError(err.response?.data?.message || 'Failed to delete award');
            }
          }}
        />
      ) : null}
      {editing ? (
        <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">{editing === 'new' ? 'Add award' : 'Edit award'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input required name="title" value={form.title} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Year">
              <input name="year" value={form.year} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Count (e.g. x1)">
              <input name="count" value={form.count} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Order">
              <input type="number" name="order" value={form.order} onChange={onChange} className={inputClass} />
            </Field>
          </div>
          <Field label="Badge text (one line per row)">
            <textarea name="badge" rows={4} value={form.badge} onChange={onChange} className={inputClass} />
          </Field>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={() => { setEditing(null); setForm(emptyAward); }} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium">
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

export function PartnersPanel() {
  const [partners, setPartners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingPartner, setEditingPartner] = useState(null);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [partnerForm, setPartnerForm] = useState(emptyPartner);
  const [testimonialForm, setTestimonialForm] = useState(emptyTestimonial);
  const [clientsCount, setClientsCount] = useState('25k+');
  const [avatarsText, setAvatarsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [p, t, s] = await Promise.all([getPartners(), getTestimonials(), getSettings()]);
      setPartners(p.data || []);
      setTestimonials(t.data || []);
      setClientsCount(s.data?.clientsCount || '25k+');
      setAvatarsText((s.data?.partnerAvatars || []).join('\n'));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load partners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveMeta = async () => {
    setSaving(true);
    setError('');
    try {
      await updateSettings({
        clientsCount,
        partnerAvatars: avatarsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save partner settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-8">
      <div>
        <h2 className="mb-4 text-lg font-bold">Partners</h2>
        {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
        {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

        <div className="mb-6 space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">Section settings</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Happy clients count (e.g. 25k+)">
              <input value={clientsCount} onChange={(e) => setClientsCount(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Avatar image URLs (one per line)">
              <textarea rows={4} value={avatarsText} onChange={(e) => setAvatarsText(e.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label="Upload avatar images">
            <input
              type="file"
              accept="image/*"
              multiple
              className="text-sm"
              onChange={async (e) => {
                const files = [...(e.target.files || [])];
                if (!files.length) return;
                setUploading(true);
                setError('');
                try {
                  const urls = [];
                  for (const file of files) {
                    const { data } = await uploadFile(file);
                    if (data?.url) urls.push(data.url);
                  }
                  if (urls.length) {
                    setAvatarsText((prev) => [prev.trim(), ...urls].filter(Boolean).join('\n'));
                  }
                } catch (err) {
                  setError(err.response?.data?.message || 'Avatar upload failed');
                } finally {
                  setUploading(false);
                  e.target.value = '';
                }
              }}
            />
            {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
          </Field>
          <button type="button" onClick={saveMeta} disabled={saving || uploading} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {saving ? 'Saving…' : 'Save section settings'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold">Logo grid</h3>
          <button
            type="button"
            onClick={() => {
              setEditingPartner('new');
              setPartnerForm({ ...emptyPartner, order: partners.length + 1 });
            }}
            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white"
          >
            Add Partner
          </button>
        </div>
        {!loading ? (
          <CrudTable
            columns={['Name', 'Order']}
            emptyLabel="No partners yet."
            rows={partners.map((item) => ({
              _id: item._id,
              item,
              cells: [item.name, item.order],
            }))}
            onEdit={(item) => {
              setEditingPartner(item._id);
              setPartnerForm({ name: item.name || '', logoUrl: item.logoUrl || '', order: item.order ?? 0 });
            }}
            onDelete={async (id) => {
              if (!window.confirm('Delete this partner?')) return;
              await deletePartner(id);
              await load();
            }}
          />
        ) : null}
        {editingPartner ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                const payload = { ...partnerForm, order: Number(partnerForm.order) || 0 };
                if (editingPartner === 'new') await createPartner(payload);
                else await updatePartner(editingPartner, payload);
                setEditingPartner(null);
                setPartnerForm(emptyPartner);
                await load();
              } catch (err) {
                setError(err.response?.data?.message || 'Failed to save partner');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5"
          >
            <h3 className="font-bold">{editingPartner === 'new' ? 'Add partner' : 'Edit partner'}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  name="name"
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                />
              </Field>
              <Field label="Order">
                <input
                  type="number"
                  value={partnerForm.order}
                  onChange={(e) => setPartnerForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  className={inputClass}
                />
              </Field>
            </div>
            <Field label="Logo URL">
              <input
                name="logoUrl"
                value={partnerForm.logoUrl}
                onChange={(e) => setPartnerForm((p) => ({ ...p, logoUrl: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label="Upload logo">
              <input
                type="file"
                accept="image/*"
                className="text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  setError('');
                  try {
                    const { data } = await uploadFile(file);
                    setPartnerForm((p) => ({ ...p, logoUrl: data.url }));
                  } catch (err) {
                    setError(err.response?.data?.message || 'Logo upload failed');
                  } finally {
                    setUploading(false);
                    e.target.value = '';
                  }
                }}
              />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {partnerForm.logoUrl ? (
                <img
                  src={mediaUrl(partnerForm.logoUrl)}
                  alt=""
                  className="mt-2 h-16 w-16 rounded object-contain border border-zinc-200 bg-white"
                />
              ) : null}
            </Field>
            <div className="flex gap-2">
              <button type="submit" disabled={saving || uploading} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                Save
              </button>
              <button type="button" onClick={() => setEditingPartner(null)} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium">
                Cancel
              </button>
            </div>
          </form>
        ) : null}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold">Testimonials</h3>
          <button
            type="button"
            onClick={() => {
              setEditingTestimonial('new');
              setTestimonialForm({ ...emptyTestimonial, order: testimonials.length + 1 });
            }}
            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white"
          >
            Add Testimonial
          </button>
        </div>
        {!loading ? (
          <CrudTable
            columns={['Name', 'Role', 'Order']}
            emptyLabel="No testimonials yet."
            rows={testimonials.map((item) => ({
              _id: item._id,
              item,
              cells: [item.name, item.role, item.order],
            }))}
            onEdit={(item) => {
              setEditingTestimonial(item._id);
              setTestimonialForm({
                quote: item.quote || '',
                name: item.name || '',
                role: item.role || '',
                photo: item.photo || '',
                order: item.order ?? 0,
              });
            }}
            onDelete={async (id) => {
              if (!window.confirm('Delete this testimonial?')) return;
              await deleteTestimonial(id);
              await load();
            }}
          />
        ) : null}
        {editingTestimonial ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSaving(true);
              try {
                const payload = { ...testimonialForm, order: Number(testimonialForm.order) || 0 };
                if (editingTestimonial === 'new') await createTestimonial(payload);
                else await updateTestimonial(editingTestimonial, payload);
                setEditingTestimonial(null);
                setTestimonialForm(emptyTestimonial);
                await load();
              } catch (err) {
                setError(err.response?.data?.message || 'Failed to save testimonial');
              } finally {
                setSaving(false);
              }
            }}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5"
          >
            <h3 className="font-bold">{editingTestimonial === 'new' ? 'Add testimonial' : 'Edit testimonial'}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  required
                  value={testimonialForm.name}
                  onChange={(e) => setTestimonialForm((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass}
                />
              </Field>
              <Field label="Role">
                <input
                  value={testimonialForm.role}
                  onChange={(e) => setTestimonialForm((p) => ({ ...p, role: e.target.value }))}
                  className={inputClass}
                />
              </Field>
              <Field label="Order">
                <input
                  type="number"
                  value={testimonialForm.order}
                  onChange={(e) => setTestimonialForm((p) => ({ ...p, order: Number(e.target.value) }))}
                  className={inputClass}
                />
              </Field>
            </div>
            <Field label="Quote">
              <textarea
                required
                rows={3}
                value={testimonialForm.quote}
                onChange={(e) => setTestimonialForm((p) => ({ ...p, quote: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label="Photo URL">
              <input
                value={testimonialForm.photo}
                onChange={(e) => setTestimonialForm((p) => ({ ...p, photo: e.target.value }))}
                className={inputClass}
              />
            </Field>
            <Field label="Upload photo">
              <input
                type="file"
                accept="image/*"
                className="text-sm"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploading(true);
                  setError('');
                  try {
                    const { data } = await uploadFile(file);
                    setTestimonialForm((p) => ({ ...p, photo: data.url }));
                  } catch (err) {
                    setError(err.response?.data?.message || 'Photo upload failed');
                  } finally {
                    setUploading(false);
                    e.target.value = '';
                  }
                }}
              />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {testimonialForm.photo ? (
                <img
                  src={mediaUrl(testimonialForm.photo)}
                  alt=""
                  className="mt-2 h-16 w-16 rounded-full object-cover border border-zinc-200"
                />
              ) : null}
            </Field>
            <div className="flex gap-2">
              <button type="submit" disabled={saving || uploading} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
                Save
              </button>
              <button type="button" onClick={() => setEditingTestimonial(null)} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium">
                Cancel
              </button>
            </div>
          </form>
        ) : null}
      </div>
    </section>
  );
}

export function NewsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPost);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getPosts();
      setItems(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onChange = (e) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'number' ? Number(value) : value }));
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, image: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Latest news</h2>
        <button
          type="button"
          onClick={() => {
            setEditing('new');
            setForm({ ...emptyPost, order: items.length + 1 });
          }}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white"
        >
          Add Post
        </button>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}
      {!loading ? (
        <CrudTable
          columns={['Title', 'Tag', 'Date', 'Order']}
          emptyLabel="No posts yet."
          rows={items.map((item) => ({
            _id: item._id,
            item,
            cells: [item.title, item.tag, item.date, item.order],
          }))}
          onEdit={(item) => {
            setEditing(item._id);
            setForm({
              tag: item.tag || '',
              title: item.title || '',
              date: item.date || '',
              image: item.image || '',
              order: item.order ?? 0,
            });
          }}
          onDelete={async (id) => {
            if (!window.confirm('Delete this post?')) return;
            await deletePost(id);
            if (editing === id) {
              setEditing(null);
              setForm(emptyPost);
            }
            await load();
          }}
        />
      ) : null}
      {editing ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            setError('');
            try {
              const payload = { ...form, order: Number(form.order) || 0 };
              if (editing === 'new') await createPost(payload);
              else await updatePost(editing, payload);
              setEditing(null);
              setForm(emptyPost);
              await load();
            } catch (err) {
              setError(err.response?.data?.message || 'Failed to save post');
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5"
        >
          <h3 className="font-bold">{editing === 'new' ? 'Add post' : 'Edit post'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input required name="title" value={form.title} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Tag">
              <input name="tag" value={form.tag} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Date">
              <input name="date" value={form.date} onChange={onChange} className={inputClass} placeholder="May 29, 2025" />
            </Field>
            <Field label="Order">
              <input type="number" name="order" value={form.order} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Image URL">
              <input name="image" value={form.image} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Upload image">
              <input type="file" accept="image/*" onChange={onUpload} className="text-sm" />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {form.image ? (
                <img src={mediaUrl(form.image)} alt="" className="mt-2 h-24 w-36 rounded object-cover border border-zinc-200" />
              ) : null}
            </Field>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving || uploading} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={() => { setEditing(null); setForm(emptyPost); }} className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium">
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

export function BannerPanel() {
  const [form, setForm] = useState({
    heroVideoUrl: '',
    heroPosterUrl: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSettings();
        if (!active) return;
        setForm({
          heroVideoUrl: data.heroVideoUrl || '',
          heroPosterUrl: data.heroPosterUrl || '',
        });
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load banner settings');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onUploadVideo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, heroVideoUrl: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Video upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onUploadPoster = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, heroPosterUrl: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Poster upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateSettings({
        heroVideoUrl: form.heroVideoUrl,
        heroPosterUrl: form.heroPosterUrl,
      });
      setSuccess('Banner video saved. Refresh the homepage to see it.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save banner');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Banner</h2>
      <p className="text-sm text-zinc-500">
        Homepage hero background video. Upload a file or paste a direct video URL.
      </p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
      <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
        <Field label="Hero video URL">
          <input name="heroVideoUrl" value={form.heroVideoUrl} onChange={onChange} className={inputClass} />
        </Field>
        <Field label="Upload hero video">
          <input type="file" accept="video/*" onChange={onUploadVideo} className="text-sm" />
          {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
        </Field>
        <Field label="Hero poster URL">
          <input name="heroPosterUrl" value={form.heroPosterUrl} onChange={onChange} className={inputClass} />
        </Field>
        <Field label="Upload poster image">
          <input type="file" accept="image/*" onChange={onUploadPoster} className="text-sm" />
        </Field>
        {form.heroVideoUrl || form.heroPosterUrl ? (
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
            {form.heroVideoUrl ? (
              <video
                key={form.heroVideoUrl}
                src={mediaUrl(form.heroVideoUrl)}
                poster={form.heroPosterUrl ? mediaUrl(form.heroPosterUrl) : undefined}
                className="max-h-56 w-full object-cover"
                muted
                controls
              />
            ) : (
              <img
                src={mediaUrl(form.heroPosterUrl)}
                alt=""
                className="max-h-56 w-full object-cover"
              />
            )}
          </div>
        ) : null}
        <button
          type="submit"
          disabled={saving || uploading}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save banner'}
        </button>
      </form>
    </section>
  );
}

const DEFAULT_INTRO_SLOTS = ['', '', ''];

export function IntroPanel() {
  const [images, setImages] = useState(DEFAULT_INTRO_SLOTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSettings();
        if (!active) return;
        const list = Array.isArray(data.introImages) ? data.introImages.filter(Boolean) : [];
        setImages([list[0] || '', list[1] || '', list[2] || '']);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load introduction images');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const setSlot = (index, value) => {
    setImages((prev) => prev.map((item, i) => (i === index ? value : item)));
  };

  const onUpload = async (index, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingIndex(index);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setSlot(index, data.url);
    } catch (err) {
      setError(err.response?.data?.message || 'Image upload failed');
    } finally {
      setUploadingIndex(null);
      e.target.value = '';
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const introImages = images.map((url) => url.trim()).filter(Boolean);
      await updateSettings({ introImages });
      setSuccess('Introduction images saved. Refresh the homepage to see them.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save introduction images');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Introduction</h2>
      <p className="text-sm text-zinc-500">
        Homepage introduction gallery — up to 3 images. Upload via Cloudinary or paste a URL.
      </p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
      <form onSubmit={onSave} className="space-y-5 rounded-xl border border-zinc-200 bg-white p-5">
        {images.map((url, index) => (
          <div key={index} className="space-y-2 rounded-lg border border-zinc-100 bg-zinc-50 p-4">
            <p className="text-sm font-semibold text-zinc-700">Image {index + 1}</p>
            <Field label="Image URL">
              <input
                value={url}
                onChange={(e) => setSlot(index, e.target.value)}
                className={inputClass}
                placeholder="https://…"
              />
            </Field>
            <Field label="Upload image">
              <input
                type="file"
                accept="image/*"
                className="text-sm"
                onChange={(e) => onUpload(index, e)}
              />
              {uploadingIndex === index ? (
                <p className="mt-1 text-xs text-zinc-500">Uploading…</p>
              ) : null}
            </Field>
            {url ? (
              <img
                src={mediaUrl(url)}
                alt=""
                className="mt-2 h-28 w-full max-w-xs rounded-lg object-cover border border-zinc-200"
              />
            ) : null}
          </div>
        ))}
        <button
          type="submit"
          disabled={saving || uploadingIndex !== null}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save introduction images'}
        </button>
      </form>
    </section>
  );
}

export function ContactSettingsPanel() {
  const [form, setForm] = useState({
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    hours: '',
    socialsText: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSettings();
        if (!active) return;
        setForm({
          email: data.email || '',
          phone: data.phone || '',
          addressLine1: data.addressLine1 || '',
          addressLine2: data.addressLine2 || '',
          hours: data.hours || '',
          socialsText: (data.socials || [])
            .map((s) => `${s.label}|${s.href}`)
            .join('\n'),
        });
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load contact settings');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const socials = form.socialsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split('|');
          return { label: (label || '').trim(), href: rest.join('|').trim() };
        })
        .filter((s) => s.label && s.href);

      await updateSettings({
        email: form.email,
        phone: form.phone,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        hours: form.hours,
        socials,
      });
      setSuccess('Contact settings saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Contact info</h2>
      <p className="text-sm text-zinc-500">
        Updates the Contact page and footer email / phone / socials. Inbox messages stay in the Messages tab.
      </p>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {success ? <p className="text-sm text-emerald-600">{success}</p> : null}
      <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email">
            <input name="email" value={form.email} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Phone">
            <input name="phone" value={form.phone} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Address line 1">
            <input name="addressLine1" value={form.addressLine1} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Address line 2">
            <input name="addressLine2" value={form.addressLine2} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Hours">
            <input name="hours" value={form.hours} onChange={onChange} className={inputClass} />
          </Field>
        </div>
        <Field label="Socials (one per line: Label|https://...)">
          <textarea name="socialsText" rows={5} value={form.socialsText} onChange={onChange} className={inputClass} />
        </Field>
        <button type="submit" disabled={saving} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {saving ? 'Saving…' : 'Save contact info'}
        </button>
      </form>
    </section>
  );
}
