import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MappingManager() {
  const { programId, courseId } = useParams();

  const [mappings, setMappings] = useState([]);
  const [plos, setPlos] = useState([]);
  const [clos, setClos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ plo: '', clo: '', weightage: '' });

  const fetchAll = async () => {
    try {
      const [mappingRes, ploRes, cloRes] = await Promise.all([
        api.get(`/plo-clo-mappings/?program=${programId}&course=${courseId}`),
        api.get(`/plos/?program=${programId}`),
        api.get(`/clos/?course=${courseId}`),
      ]);
      setMappings(Array.isArray(mappingRes.data) ? mappingRes.data : mappingRes.data.results ?? []);
      setPlos(Array.isArray(ploRes.data) ? ploRes.data : ploRes.data.results ?? []);
      setClos(Array.isArray(cloRes.data) ? cloRes.data : cloRes.data.results ?? []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load mapping data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [programId, courseId]);

  const openAdd = () => {
    setEditing(null);
    setForm({ plo: '', clo: '', weightage: '' });
    setModalOpen(true);
  };

  const openEdit = (mapping) => {
    setEditing(mapping);
    setForm({
      plo: mapping.plo_id || mapping.plo || '',
      clo: mapping.clo_id || mapping.clo || '',
      weightage: mapping.weightage || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        plo: form.plo,
        clo: form.clo,
        weightage: form.weightage,
        program: programId,
        course: courseId,
      };
      if (editing) {
        await api.put(`/plo-clo-mappings/${editing.id}/`, payload);
      } else {
        await api.post(`/plo-clo-mappings/?program=${programId}&course=${courseId}`, payload);
      }
      setModalOpen(false);
      setLoading(true);
      await fetchAll();
    } catch (err) {
      const data = err.response?.data;
      setError(typeof data === 'string' ? data : data?.detail || Object.values(data || {}).flat().join(', ') || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this mapping?')) return;
    try {
      await api.delete(`/plo-clo-mappings/${id}/`);
      setMappings(mappings.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete mapping.');
    }
  };

  const getPloLabel = (id) => {
    const plo = plos.find((p) => p.id === id);
    return plo ? `PLO ${plo.number} - ${plo.heading}` : `PLO ${id}`;
  };

  const getCloLabel = (id) => {
    const clo = clos.find((c) => c.id === id);
    return clo ? `CLO ${clo.number} - ${clo.heading}` : `CLO ${id}`;
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/admin/programs" className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800">
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </Link>

      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">PLO-CLO Mappings</h1>
        <button
          onClick={openAdd}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          + Add Mapping
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {mappings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No mappings defined yet. Click "Add Mapping" to create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-6 py-4 font-semibold">PLO</th>
                <th className="px-6 py-4 font-semibold">CLO</th>
                <th className="px-6 py-4 font-semibold">Weightage</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mappings.map((m) => (
                <tr key={m.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-800">{getPloLabel(m.plo_id || m.plo)}</td>
                  <td className="px-6 py-4 text-slate-700">{getCloLabel(m.clo_id || m.clo)}</td>
                  <td className="px-6 py-4 text-slate-700">{m.weightage}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEdit(m)}
                        className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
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
            <h2 className="mb-4 text-xl font-bold text-slate-800">{editing ? 'Edit Mapping' : 'Add Mapping'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">PLO</label>
                <select
                  required
                  value={form.plo}
                  onChange={(e) => setForm({ ...form, plo: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Select PLO</option>
                  {plos.map((plo) => (
                    <option key={plo.id} value={plo.id}>
                      PLO {plo.number} - {plo.heading}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">CLO</label>
                <select
                  required
                  value={form.clo}
                  onChange={(e) => setForm({ ...form, clo: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Select CLO</option>
                  {clos.map((clo) => (
                    <option key={clo.id} value={clo.id}>
                      CLO {clo.number} - {clo.heading}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Weightage</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.weightage}
                  onChange={(e) => setForm({ ...form, weightage: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., 0.5"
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
