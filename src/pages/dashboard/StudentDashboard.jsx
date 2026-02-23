import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data: res } = await api.get('/student_dashboard/');
        setData(res);
      } catch (err) {
        setError(err.response?.data?.error || err.response?.data?.detail || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800">{error}</div>
      </div>
    );
  }

  const sections = data?.sections ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-800">Student Dashboard</h1>

      {sections.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          You are not enrolled in any sections yet.
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-slate-700">Your Enrolled Sections</h2>
          {sections.map((section) => (
            <div
              key={section.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link
                    to={`/sections/${section.id}`}
                    className="text-lg font-semibold text-slate-800 hover:text-blue-600"
                  >
                    {section.course__name || section.course_name} &mdash; Section {section.section}
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">
                    Semester {section.semester}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/sections/${section.id}/results`}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                  >
                    View Marks
                  </Link>
                  <Link
                    to={`/sections/${section.id}/obe-results`}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                  >
                    CLO Results
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
