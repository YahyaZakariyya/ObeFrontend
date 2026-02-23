import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function TraditionalResult() {
  const { sectionId } = useParams();
  const { user } = useAuth();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isFaculty = user?.role === 'faculty' || user?.role === 'admin';

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const endpoint = isFaculty
          ? `/faculty/section/${sectionId}/final_result/`
          : `/student/section/${sectionId}/final_result/`;
        const { data } = await api.get(endpoint);
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load results.');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [sectionId, isFaculty]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800">{error}</div>
      </div>
    );
  }

  // Handle both array and object response formats
  const rows = Array.isArray(result) ? result : result?.results ?? result?.breakdown ?? [];
  const summary = result?.summary ?? null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        to={`/sections/${sectionId}`}
        className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
      >
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Section
      </Link>

      <h1 className="mb-8 text-3xl font-bold text-slate-800">Traditional Results</h1>

      {rows.length === 0 && !summary ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No result data available yet.
        </div>
      ) : (
        <>
          {rows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    {isFaculty && <th className="px-6 py-4 font-semibold">Student</th>}
                    <th className="px-6 py-4 font-semibold">Assessment Type</th>
                    <th className="px-6 py-4 font-semibold">Total Marks</th>
                    <th className="px-6 py-4 font-semibold">Marks Obtained</th>
                    <th className="px-6 py-4 font-semibold">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr key={idx} className="transition hover:bg-slate-50">
                      {isFaculty && (
                        <td className="px-6 py-4 font-medium text-slate-800">
                          {row.student_name || row.student || '-'}
                        </td>
                      )}
                      <td className="px-6 py-4 text-slate-800">{row.assessment_type || row.type || '-'}</td>
                      <td className="px-6 py-4 text-slate-700">{row.total_marks ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-700">{row.marks_obtained ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-700">
                        {row.percentage != null ? `${parseFloat(row.percentage).toFixed(1)}%` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {summary && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-slate-800">Summary</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {summary.total_marks != null && (
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">Total Marks</p>
                    <p className="text-xl font-bold text-slate-800">{summary.total_marks}</p>
                  </div>
                )}
                {summary.marks_obtained != null && (
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">Marks Obtained</p>
                    <p className="text-xl font-bold text-slate-800">{summary.marks_obtained}</p>
                  </div>
                )}
                {summary.percentage != null && (
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">Percentage</p>
                    <p className="text-xl font-bold text-slate-800">{parseFloat(summary.percentage).toFixed(1)}%</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
