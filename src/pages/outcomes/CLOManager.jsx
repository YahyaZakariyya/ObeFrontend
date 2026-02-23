import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const emptyCLO = { number: '', heading: '', description: '', weightage: '' };

export default function CLOManager() {
  const { courseId } = useParams();
  const [clos, setClos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyCLO });
  const [saving, setSaving] = useState(false);

  const fetchCLOs = async () => {
    try {
      const { data } = await api.get(`/clos/?course=${courseId}`);
      setClos(Array.isArray(data) ? data : data.results ?? []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load CLOs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCLOs();
  }, [courseId]);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyCLO });
    setModalOpen(true);
  };

  const openEdit = (clo) => {
    setEditing(clo);
    setForm({
      number: clo.number || '',
      heading: clo.heading || '',
      description: clo.description || '',
      weightage: clo.weightage || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, course: courseId };
      if (editing) {
        await api.put(`/clos/${editing.id}/`, payload);
      } else {
        await api.post(`/clos/?course=${courseId}`, payload);
      }
      setModalOpen(false);
      setLoading(true);
      await fetchCLOs();
    } catch (err) {
      const data = err.response?.data;
      setError(typeof data === 'string' ? data : data?.detail || Object.values(data || {}).flat().join(', ') || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this CLO?')) return;
    try {
      await api.delete(`/clos/${id}/`);
      setClos(clos.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete CLO.');
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/admin/courses" className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800">
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Courses
      </Link>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Course Learning Outcomes</h1>
        <button
          onClick={openAdd}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          + Add CLO
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {clos.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No CLOs defined yet. Click "Add CLO" to create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-6 py-4 font-semibold">Number</th>
                <th className="px-6 py-4 font-semibold">Heading</th>
                <th className="px-6 py-4 font-semibold">Description</th>
                <th className="px-6 py-4 font-semibold">Weightage</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clos.map((clo) => (
                <tr key={clo.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">CLO {clo.number}</td>
                  <td className="px-6 py-4 text-slate-700">{clo.heading}</td>
                  <td className="max-w-xs truncate px-6 py-4 text-slate-700">{clo.description}</td>
                  <td className="px-6 py-4 text-slate-700">{clo.weightage}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(clo)}
                        className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(clo.id)}
                        className="rounded bg-red-100 px-3 py-1 text-xs font-medium text-red-700 transition hover:bg-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-bold text-slate-800">{editing ? 'Edit CLO' : 'Add CLO'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Number</label>
                <input
                  type="number"
                  required
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., 1"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Heading</label>
                <input
                  required
                  value={form.heading}
                  onChange={(e) => setForm({ ...form, heading: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="CLO heading"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Describe this CLO"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Weightage</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.weightage}
                  onChange={(e) => setForm({ ...form, weightage: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., 0.25"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg bg-slate-100 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
