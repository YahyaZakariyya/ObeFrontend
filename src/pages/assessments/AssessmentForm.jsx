import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ASSESSMENT_TYPES = ['quiz', 'assignment', 'midterm', 'final', 'project', 'presentation', 'lab'];

export default function AssessmentForm() {
  const { sectionId, assessmentId } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(assessmentId);

  const [form, setForm] = useState({ title: '', date: '', type: 'quiz', weightage: '' });
  const [questions, setQuestions] = useState([]);
  const [clos, setClos] = useState([]);
  const [sectionData, setSectionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // New question form state
  const [newQuestion, setNewQuestion] = useState({ marks: '', clo_ids: [] });
  const [editingQuestion, setEditingQuestion] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch section to get course ID for CLOs
        const { data: sec } = await api.get(`/sections/${sectionId}/`);
        setSectionData(sec);

        const courseId = sec.course_id || sec.course;
        if (courseId) {
          const { data: closData } = await api.get(`/clos/?course=${courseId}`);
          setClos(Array.isArray(closData) ? closData : closData.results ?? []);
        }

        if (isEdit) {
          const { data: assessment } = await api.get(`/assessments/${assessmentId}/`);
          setForm({
            title: assessment.title || '',
            date: assessment.date || '',
            type: assessment.type || 'quiz',
            weightage: assessment.weightage || '',
          });

          const { data: qData } = await api.get(`/assessments/${assessmentId}/questions/`);
          setQuestions(Array.isArray(qData) ? qData : qData.results ?? []);
        }
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load form data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [sectionId, assessmentId, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const payload = { ...form, section: sectionId };
      if (isEdit) {
        await api.put(`/assessments/${assessmentId}/`, payload);
      } else {
        await api.post('/assessments/', payload);
      }
      navigate(`/sections/${sectionId}/assessments`);
    } catch (err) {
      const data = err.response?.data;
      const message =
        typeof data === 'string' ? data : data?.detail || Object.values(data || {}).flat().join(', ') || 'Save failed.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.marks) return;
    setError('');
    try {
      const { data } = await api.post(`/assessments/${assessmentId}/questions/`, {
        marks: newQuestion.marks,
        clos: newQuestion.clo_ids,
      });
      setQuestions([...questions, data]);
      setNewQuestion({ marks: '', clo_ids: [] });
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add question.');
    }
  };

  const handleUpdateQuestion = async (qId) => {
    setError('');
    try {
      const { data } = await api.put(`/questions/${qId}/`, {
        marks: editingQuestion.marks,
        clos: editingQuestion.clo_ids,
      });
      setQuestions(questions.map((q) => (q.id === qId ? data : q)));
      setEditingQuestion(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update question.');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${qId}/`);
      setQuestions(questions.filter((q) => q.id !== qId));
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete question.');
    }
  };

  const toggleClo = (cloId, list, setter) => {
    setter({
      ...list,
      clo_ids: list.clo_ids.includes(cloId)
        ? list.clo_ids.filter((id) => id !== cloId)
        : [...list.clo_ids, cloId],
    });
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to={`/sections/${sectionId}/assessments`}
        className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
      >
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Assessments
      </Link>

      <h1 className="mb-8 text-3xl font-bold text-slate-800">
        {isEdit ? 'Edit Assessment' : 'Create Assessment'}
      </h1>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Assessment Form */}
      <form onSubmit={handleSubmit} className="mb-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
            <input
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g., Quiz 1"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {ASSESSMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Date</label>
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Weightage (%)</label>
            <input
              name="weightage"
              type="number"
              min="0"
              max="100"
              value={form.weightage}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g., 10"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Assessment' : 'Create Assessment'}
          </button>
        </div>
      </form>

      {/* Questions Section (only for edit mode) */}
      {isEdit && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-slate-800">Questions</h2>

          {questions.length > 0 && (
            <div className="mb-6 space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4"
                >
                  {editingQuestion?.id === q.id ? (
                    <>
                      <span className="text-sm font-medium text-slate-600">Q{idx + 1}:</span>
                      <input
                        type="number"
                        value={editingQuestion.marks}
                        onChange={(e) => setEditingQuestion({ ...editingQuestion, marks: e.target.value })}
                        className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
                        placeholder="Marks"
                      />
                      <div className="flex flex-wrap gap-1">
                        {clos.map((clo) => (
                          <button
                            key={clo.id}
                            type="button"
                            onClick={() => toggleClo(clo.id, editingQuestion, setEditingQuestion)}
                            className={`rounded px-2 py-0.5 text-xs font-medium transition ${
                              editingQuestion.clo_ids.includes(clo.id)
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            CLO {clo.number || clo.id}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => handleUpdateQuestion(q.id)}
                        className="rounded bg-green-600 px-3 py-1 text-xs font-medium text-white hover:bg-green-700"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingQuestion(null)}
                        className="rounded bg-slate-400 px-3 py-1 text-xs font-medium text-white hover:bg-slate-500"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-sm font-medium text-slate-600">Q{idx + 1}:</span>
                      <span className="text-sm text-slate-800">{q.marks} marks</span>
                      <div className="flex flex-wrap gap-1">
                        {(q.clos || q.clo_ids || []).map((cloId) => {
                          const clo = clos.find((c) => c.id === cloId);
                          return (
                            <span key={cloId} className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700">
                              CLO {clo?.number || cloId}
                            </span>
                          );
                        })}
                      </div>
                      <div className="ml-auto flex gap-2">
                        <button
                          onClick={() =>
                            setEditingQuestion({ id: q.id, marks: q.marks, clo_ids: q.clos || q.clo_ids || [] })
                          }
                          className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="rounded bg-red-100 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-200"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add new question */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-slate-300 p-4">
            <span className="text-sm font-medium text-slate-600">New:</span>
            <input
              type="number"
              value={newQuestion.marks}
              onChange={(e) => setNewQuestion({ ...newQuestion, marks: e.target.value })}
              className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
              placeholder="Marks"
            />
            <div className="flex flex-wrap gap-1">
              {clos.map((clo) => (
                <button
                  key={clo.id}
                  type="button"
                  onClick={() => toggleClo(clo.id, newQuestion, setNewQuestion)}
                  className={`rounded px-2 py-0.5 text-xs font-medium transition ${
                    newQuestion.clo_ids.includes(clo.id)
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                  }`}
                >
                  CLO {clo.number || clo.id}
                </button>
              ))}
            </div>
            <button
              onClick={handleAddQuestion}
              className="rounded bg-blue-600 px-4 py-1 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
