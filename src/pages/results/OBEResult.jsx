import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function OBEResult() {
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
          ? `/faculty/section/${sectionId}/clo_result/`
          : `/student/section/${sectionId}/clo_result/`;
        const { data } = await api.get(endpoint);
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load CLO results.');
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

  // Handle both array and object response
  const cloData = Array.isArray(result) ? result : result?.clo_results ?? result?.results ?? [];

  const getBarColor = (percentage) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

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

      <h1 className="mb-8 text-3xl font-bold text-slate-800">CLO Attainment Results</h1>

      {cloData.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No CLO attainment data available yet.
        </div>
      ) : (
        <>
          {/* Bar Chart */}
          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-semibold text-slate-800">CLO Attainment Chart</h2>
            <div className="space-y-4">
              {cloData.map((clo, idx) => {
                const percentage = parseFloat(clo.attainment_percentage ?? clo.percentage ?? 0);
                return (
                  <div key={clo.clo_id || idx}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        CLO {clo.clo_number || clo.number || idx + 1}
                        {clo.clo_heading || clo.heading ? ` - ${clo.clo_heading || clo.heading}` : ''}
                      </span>
                      <span className="font-semibold text-slate-800">{percentage.toFixed(1)}%</span>
                    </div>
                    <div className="h-6 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getBarColor(percentage)}`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-6 py-4 font-semibold">CLO</th>
                  <th className="px-6 py-4 font-semibold">Heading</th>
                  {cloData[0]?.total_marks != null && (
                    <th className="px-6 py-4 font-semibold">Total Marks</th>
                  )}
                  {cloData[0]?.marks_obtained != null && (
                    <th className="px-6 py-4 font-semibold">Marks Obtained</th>
                  )}
                  <th className="px-6 py-4 font-semibold">Attainment %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cloData.map((clo, idx) => {
                  const percentage = parseFloat(clo.attainment_percentage ?? clo.percentage ?? 0);
                  return (
                    <tr key={clo.clo_id || idx} className="transition hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-800">
                        CLO {clo.clo_number || clo.number || idx + 1}
                      </td>
                      <td className="px-6 py-4 text-slate-700">{clo.clo_heading || clo.heading || '-'}</td>
                      {clo.total_marks != null && (
                        <td className="px-6 py-4 text-slate-700">{clo.total_marks}</td>
                      )}
                      {clo.marks_obtained != null && (
                        <td className="px-6 py-4 text-slate-700">{clo.marks_obtained}</td>
                      )}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            percentage >= 60
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {percentage.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
