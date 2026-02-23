import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ViewMarks() {
  const { sectionId, assessmentId } = useParams();
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        const { data } = await api.get(
          `/assessment-marks/?assessment_id=${assessmentId}&section_id=${sectionId}`
        );
        setMarks(Array.isArray(data) ? data : data.results ?? []);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load marks.');
      } finally {
        setLoading(false);
      }
    };
    fetchMarks();
  }, [sectionId, assessmentId]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800">{error}</div>
      </div>
    );
  }

  const totalMarks = marks.reduce((sum, m) => sum + (m.total_marks || m.marks || 0), 0);
  const totalObtained = marks.reduce((sum, m) => sum + (m.marks_obtained || 0), 0);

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

      <h1 className="mb-8 text-3xl font-bold text-slate-800">Your Marks</h1>

      {marks.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No marks available for this assessment yet.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-6 py-4 font-semibold">Question</th>
                  <th className="px-6 py-4 font-semibold">Total Marks</th>
                  <th className="px-6 py-4 font-semibold">Marks Obtained</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {marks.map((m, idx) => (
                  <tr key={m.id || idx} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {m.question_label || `Q${idx + 1}`}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{m.total_marks || m.marks || '-'}</td>
                    <td className="px-6 py-4 text-slate-700">{m.marks_obtained ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-300 font-semibold">
                  <td className="px-6 py-4 text-slate-800">Total</td>
                  <td className="px-6 py-4 text-slate-800">{totalMarks}</td>
                  <td className="px-6 py-4 text-slate-800">{totalObtained}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
