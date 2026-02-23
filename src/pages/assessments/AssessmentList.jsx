import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AssessmentList() {
  const { sectionId } = useParams();
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isFaculty = user?.role === 'faculty' || user?.role === 'admin';

  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        const { data } = await api.get(`/assessments/?section=${sectionId}`);
        setAssessments(Array.isArray(data) ? data : data.results ?? []);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load assessments.');
      } finally {
        setLoading(false);
      }
    };
    fetchAssessments();
  }, [sectionId]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800">{error}</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link
            to={`/sections/${sectionId}`}
            className="mb-2 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Section
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">Assessments</h1>
        </div>
        {isFaculty && (
          <Link
            to={`/sections/${sectionId}/assessments/new`}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-700"
          >
            + Add Assessment
          </Link>
        )}
      </div>

      {assessments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No assessments found for this section.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Type</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Weightage</th>
                <th className="px-6 py-4 font-semibold">Total Marks</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assessments.map((a) => (
                <tr key={a.id} className="transition hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{a.title}</td>
                  <td className="px-6 py-4 text-slate-700">{a.type}</td>
                  <td className="px-6 py-4 text-slate-700">{a.date}</td>
                  <td className="px-6 py-4 text-slate-700">{a.weightage}%</td>
                  <td className="px-6 py-4 text-slate-700">{a.total_marks}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {isFaculty && (
                        <>
                          <Link
                            to={`/sections/${sectionId}/assessments/${a.id}/edit`}
                            className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                          >
                            Edit
                          </Link>
                          <Link
                            to={`/sections/${sectionId}/assessments/${a.id}/marks`}
                            className="rounded bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-200"
                          >
                            Marks
                          </Link>
                        </>
                      )}
                      {!isFaculty && (
                        <Link
                          to={`/sections/${sectionId}/assessments/${a.id}/view-marks`}
                          className="rounded bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                        >
                          View Marks
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
