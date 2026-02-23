import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const emptyCourse = { course_id: '', name: '', credit_hours: '', programs: [] };

export default function CourseManager() {
  const [courses, setCourses] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyCourse });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    try {
      const [coursesRes, programsRes] = await Promise.all([
        api.get('/courses/'),
        api.get('/programs/'),
      ]);
      setCourses(Array.isArray(coursesRes.data) ? coursesRes.data : coursesRes.data.results ?? []);
      setPrograms(Array.isArray(programsRes.data) ? programsRes.data : programsRes.data.results ?? []);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyCourse });
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm({
      course_id: course.course_id || '',
      name: course.name || '',
      credit_hours: course.credit_hours || '',
      programs: course.programs || [],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/courses/${editing.id}/`, form);
      } else {
        await api.post('/courses/', form);
      }
      setModalOpen(false);
      setLoading(true);
      await fetchData();
    } catch (err) {
      const data = err.response?.data;
      setError(typeof data === 'string' ? data : data?.detail || Object.values(data || {}).flat().join(', ') || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/courses/${id}/`);
      setCourses(courses.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete course.');
    }
  };

  const toggleProgram = (programId) => {
    setForm((prev) => ({
      ...prev,
      programs: prev.programs.includes(programId)
        ? prev.programs.filter((id) => id !== programId)
        : [...prev.programs, programId],
    }));
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-800">Courses</h1>
        <button
          onClick={openAdd}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
        >
          + Add Course
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No courses found. Click "Add Course" to create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-6 py-4 font-semibold">Course ID</th>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Credit Hours</th>
                <th className="px-6 py-4 font-semibold">Programs</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((course) => (
                <tr key={course.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{course.course_id}</td>
                  <td className="px-6 py-4 text-slate-700">{course.name}</td>
                  <td className="px-6 py-4 text-slate-700">{course.credit_hours}</td>
                  <td className="px-6 py-4 text-slate-700">
                    {(course.program_names || course.programs || []).join(', ') || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Link
                        to={`/courses/${course.id}/clos`}
                        className="rounded bg-cyan-100 px-3 py-1 text-xs font-medium text-cyan-700 transition hover:bg-cyan-200"
                      >
                        CLOs
                      </Link>
                      <button
                        onClick={() => openEdit(course)}
                        className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(course.id)}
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
            <h2 className="mb-4 text-xl font-bold text-slate-800">{editing ? 'Edit Course' : 'Add Course'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Course ID</label>
                <input
                  required
                  value={form.course_id}
                  onChange={(e) => setForm({ ...form, course_id: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., CS101"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., Introduction to Programming"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Credit Hours</label>
                <input
                  type="number"
                  required
                  value={form.credit_hours}
                  onChange={(e) => setForm({ ...form, credit_hours: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="e.g., 3"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Programs</label>
                <div className="flex flex-wrap gap-2 rounded-lg border border-slate-300 bg-white p-3">
                  {programs.length === 0 ? (
                    <span className="text-sm text-slate-400">No programs available</span>
                  ) : (
                    programs.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProgram(p.id)}
                        className={`rounded px-3 py-1 text-xs font-medium transition ${
                          form.programs.includes(p.id)
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        }`}
                      >
                        {p.abbreviation || p.title}
                      </button>
                    ))
                  )}
                </div>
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
