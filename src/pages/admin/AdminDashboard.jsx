import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  createPrinciple,
  createProject,
  createService,
  createTeamMember,
  deletePrinciple,
  deleteProject,
  deleteService,
  deleteTeamMember,
  getContactMessages,
  getPrinciples,
  getProjects,
  getServices,
  getTeam,
  mediaUrl,
  updatePrinciple,
  updateProject,
  updateService,
  updateTeamMember,
  uploadFile,
} from '../../lib/api';
import {
  AwardsPanel,
  BannerPanel,
  ContactSettingsPanel,
  IntroPanel,
  NewsPanel,
  PartnersPanel,
} from './ContentPanels';

const TABS = [
  { id: 'banner', label: 'Banner' },
  { id: 'intro', label: 'Introduction' },
  { id: 'projects', label: 'Projects' },
  { id: 'services', label: 'Services' },
  { id: 'principles', label: 'Principles' },
  { id: 'awards', label: 'Awards' },
  { id: 'partners', label: 'Partners' },
  { id: 'news', label: 'News' },
  { id: 'contact', label: 'Contact' },
  { id: 'team', label: 'Team' },
  { id: 'messages', label: 'Messages' },
];

const CATEGORIES = ['Commercial', 'Documentary', 'MusicVideo', 'Branding', 'Other'];
const PRINCIPLE_ICONS = ['target', 'bulb', 'thumb', 'phone', 'camera'];

const emptyProject = {
  title: '',
  category: 'Commercial',
  client: '',
  year: new Date().getFullYear(),
  description: '',
  coverImage: '',
  videoUrl: '',
  featured: false,
  order: 0,
};

const emptyMember = {
  name: '',
  role: '',
  photo: '',
  bio: '',
  quote: '',
  order: 0,
};

const emptyService = {
  title: '',
  description: '',
  videoUrl: '',
  order: 0,
};

const emptyPrinciple = {
  title: '',
  description: '',
  icon: 'target',
  order: 0,
};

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

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('projects');

  const onLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">DUNE FRAME</p>
            <h1 className="text-xl font-bold">Admin dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-zinc-500 underline hover:text-zinc-900">
              View site
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === item.id ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-700 border border-zinc-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'banner' ? <BannerPanel /> : null}
        {tab === 'intro' ? <IntroPanel /> : null}
        {tab === 'projects' ? <ProjectsPanel /> : null}
        {tab === 'services' ? <ServicesPanel /> : null}
        {tab === 'principles' ? <PrinciplesPanel /> : null}
        {tab === 'awards' ? <AwardsPanel /> : null}
        {tab === 'partners' ? <PartnersPanel /> : null}
        {tab === 'news' ? <NewsPanel /> : null}
        {tab === 'contact' ? <ContactSettingsPanel /> : null}
        {tab === 'team' ? <TeamPanel /> : null}
        {tab === 'messages' ? <MessagesPanel /> : null}
      </div>
    </div>
  );
}

function ProjectsPanel() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyProject);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getProjects();
      setProjects(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing('new');
    setForm({ ...emptyProject, order: projects.length + 1 });
  };

  const openEdit = (project) => {
    setEditing(project._id);
    setForm({
      title: project.title || '',
      category: project.category || 'Commercial',
      client: project.client || '',
      year: project.year || new Date().getFullYear(),
      description: project.description || '',
      coverImage: project.coverImage || '',
      videoUrl: project.videoUrl || '',
      featured: Boolean(project.featured),
      order: project.order ?? 0,
    });
  };

  const closeForm = () => {
    setEditing(null);
    setForm(emptyProject);
  };

  const onChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  const onUploadCover = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, coverImage: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Cover upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onUploadVideo = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, videoUrl: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Video upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : undefined,
        order: Number(form.order) || 0,
      };
      if (editing === 'new') {
        await createProject(payload);
      } else {
        await updateProject(editing, payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    setError('');
    try {
      await deleteProject(id);
      if (editing === id) closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete project');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Projects</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Add Project
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

      {!loading ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project._id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{project.title}</td>
                  <td className="px-4 py-3">{project.category}</td>
                  <td className="px-4 py-3">{project.featured ? 'Yes' : 'No'}</td>
                  <td className="px-4 py-3">{project.order}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(project._id)}
                      className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!projects.length ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    No projects yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">{editing === 'new' ? 'Add project' : 'Edit project'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input required name="title" value={form.title} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Category">
              <select name="category" value={form.category} onChange={onChange} className={inputClass}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Client">
              <input name="client" value={form.client} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Year">
              <input
                type="number"
                name="year"
                value={form.year}
                onChange={onChange}
                className={inputClass}
              />
            </Field>
            <Field label="Video URL">
              <input name="videoUrl" value={form.videoUrl} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Upload video">
              <input type="file" accept="video/*" onChange={onUploadVideo} className="text-sm" />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {form.videoUrl ? (
                <div className="mt-2 space-y-2">
                  <video
                    key={form.videoUrl}
                    src={mediaUrl(form.videoUrl)}
                    className="max-h-40 w-full rounded border border-zinc-200 object-cover"
                    muted
                    controls
                  />
                  <p className="break-all text-xs text-zinc-500">{form.videoUrl}</p>
                </div>
              ) : null}
            </Field>
            <Field label="Order">
              <input
                type="number"
                name="order"
                value={form.order}
                onChange={onChange}
                className={inputClass}
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={onChange}
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cover image">
              <input type="file" accept="image/*" onChange={onUploadCover} className="text-sm" />
              {form.coverImage ? (
                <div className="mt-2">
                  <img
                    src={mediaUrl(form.coverImage)}
                    alt=""
                    className="h-24 w-36 rounded object-cover border border-zinc-200"
                  />
                  <p className="mt-1 break-all text-xs text-zinc-500">{form.coverImage}</p>
                </div>
              ) : null}
            </Field>
            <label className="flex items-center gap-2 pt-6 text-sm">
              <input
                type="checkbox"
                name="featured"
                checked={form.featured}
                onChange={onChange}
                className="h-4 w-4"
              />
              Featured on homepage
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function ServicesPanel() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyService);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getServices();
      setServices(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing('new');
    setForm({ ...emptyService, order: services.length + 1 });
  };

  const openEdit = (service) => {
    setEditing(service._id);
    setForm({
      title: service.title || '',
      description: service.description || '',
      videoUrl: service.videoUrl || '',
      order: service.order ?? 0,
    });
  };

  const closeForm = () => {
    setEditing(null);
    setForm(emptyService);
  };

  const onChange = (event) => {
    const { name, value, type } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const onUploadVideo = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, videoUrl: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Video upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing === 'new') {
        await createService(payload);
      } else {
        await updateService(editing, payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return;
    setError('');
    try {
      await deleteService(id);
      if (editing === id) closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete service');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Services</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Add Service
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

      {!loading ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Video</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service._id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{service.title}</td>
                  <td className="px-4 py-3">{service.order}</td>
                  <td className="max-w-[12rem] truncate px-4 py-3 text-zinc-500">
                    {service.videoUrl || '—'}
                  </td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(service)}
                      className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(service._id)}
                      className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!services.length ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    No services yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">{editing === 'new' ? 'Add service' : 'Edit service'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input required name="title" value={form.title} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Order">
              <input
                type="number"
                name="order"
                value={form.order}
                onChange={onChange}
                className={inputClass}
              />
            </Field>
            <Field label="Video URL">
              <input name="videoUrl" value={form.videoUrl} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Upload video">
              <input type="file" accept="video/*" onChange={onUploadVideo} className="text-sm" />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {form.videoUrl ? (
                <p className="mt-1 break-all text-xs text-zinc-500">{form.videoUrl}</p>
              ) : null}
            </Field>
          </div>
          <Field label="Description">
            <textarea
              name="description"
              rows={4}
              value={form.description}
              onChange={onChange}
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function PrinciplesPanel() {
  const [principles, setPrinciples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPrinciple);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getPrinciples();
      setPrinciples(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load principles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing('new');
    setForm({ ...emptyPrinciple, order: principles.length + 1 });
  };

  const openEdit = (principle) => {
    setEditing(principle._id);
    setForm({
      title: principle.title || '',
      description: principle.description || '',
      icon: principle.icon || 'target',
      order: principle.order ?? 0,
    });
  };

  const closeForm = () => {
    setEditing(null);
    setForm(emptyPrinciple);
  };

  const onChange = (event) => {
    const { name, value, type } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing === 'new') {
        await createPrinciple(payload);
      } else {
        await updatePrinciple(editing, payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save principle');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this principle?')) return;
    setError('');
    try {
      await deletePrinciple(id);
      if (editing === id) closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete principle');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Principles</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Add Principle
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

      {!loading ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Icon</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {principles.map((principle) => (
                <tr key={principle._id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{principle.title}</td>
                  <td className="px-4 py-3">{principle.icon}</td>
                  <td className="px-4 py-3">{principle.order}</td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(principle)}
                      className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(principle._id)}
                      className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!principles.length ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    No principles yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">{editing === 'new' ? 'Add principle' : 'Edit principle'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input required name="title" value={form.title} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Icon">
              <select name="icon" value={form.icon} onChange={onChange} className={inputClass}>
                {PRINCIPLE_ICONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Order">
              <input
                type="number"
                name="order"
                value={form.order}
                onChange={onChange}
                className={inputClass}
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={onChange}
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function TeamPanel() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyMember);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getTeam();
      setTeam(data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load team');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing('new');
    setForm({ ...emptyMember, order: team.length + 1 });
  };

  const openEdit = (member) => {
    setEditing(member._id);
    setForm({
      name: member.name || '',
      role: member.role || '',
      photo: member.photo || '',
      bio: member.bio || '',
      quote: member.quote || '',
      order: member.order ?? 0,
    });
  };

  const closeForm = () => {
    setEditing(null);
    setForm(emptyMember);
  };

  const onChange = (event) => {
    const { name, value, type } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const onUploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { data } = await uploadFile(file);
      setForm((prev) => ({ ...prev, photo: data.url }));
    } catch (err) {
      setError(err.response?.data?.message || 'Photo upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editing === 'new') {
        await createTeamMember(payload);
      } else {
        await updateTeamMember(editing, payload);
      }
      closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save team member');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm('Delete this team member?')) return;
    setError('');
    try {
      await deleteTeamMember(id);
      if (editing === id) closeForm();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete team member');
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Team</h2>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          Add Member
        </button>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

      {!loading ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {team.map((member) => (
                <tr key={member._id} className="border-b border-zinc-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{member.name}</td>
                  <td className="px-4 py-3">{member.role}</td>
                  <td className="px-4 py-3">{member.order}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(member)}
                      className="rounded border border-zinc-300 px-2 py-1 text-xs font-medium hover:bg-zinc-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(member._id)}
                      className="rounded border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!team.length ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    No team members yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={onSave} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5">
          <h3 className="font-bold">{editing === 'new' ? 'Add member' : 'Edit member'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <input required name="name" value={form.name} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Role">
              <input required name="role" value={form.role} onChange={onChange} className={inputClass} />
            </Field>
            <Field label="Order">
              <input
                type="number"
                name="order"
                value={form.order}
                onChange={onChange}
                className={inputClass}
              />
            </Field>
            <Field label="Photo">
              <input type="file" accept="image/*" onChange={onUploadPhoto} className="text-sm" />
              {uploading ? <p className="mt-1 text-xs text-zinc-500">Uploading…</p> : null}
              {form.photo ? (
                <div className="mt-2">
                  <img
                    src={mediaUrl(form.photo)}
                    alt=""
                    className="h-20 w-20 rounded-full object-cover border border-zinc-200"
                  />
                </div>
              ) : null}
            </Field>
          </div>
          <Field label="Bio">
            <textarea name="bio" rows={3} value={form.bio} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Hover quote">
            <input
              name="quote"
              value={form.quote}
              onChange={onChange}
              className={inputClass}
              placeholder="Enjoy the process"
            />
          </Field>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}

function MessagesPanel() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await getContactMessages();
        if (active) setMessages(data || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Failed to load messages');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Contact messages</h2>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {loading ? <p className="text-sm text-zinc-500">Loading…</p> : null}

      {!loading ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Budget</th>
                <th className="px-4 py-3">Message</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg._id} className="border-b border-zinc-100 align-top last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-500">
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : '—'}
                  </td>
                  <td className="px-4 py-3 font-medium">{msg.name}</td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${msg.email}`} className="underline">
                      {msg.email}
                    </a>
                  </td>
                  <td className="px-4 py-3">{msg.budget || '—'}</td>
                  <td className="max-w-md px-4 py-3 text-zinc-700">{msg.message}</td>
                </tr>
              ))}
              {!messages.length ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                    No messages yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
