import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function MarksEntry() {
  const { sectionId, assessmentId } = useParams();

  const [questions, setQuestions] = useState([]);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch questions
        const { data: qData } = await api.get(`/assessments/${assessmentId}/questions/`);
        const questionList = Array.isArray(qData) ? qData : qData.results ?? [];
        setQuestions(questionList);

        // Fetch enrolled students
        const { data: sData } = await api.get(`/sections/${sectionId}/students/`);
        const studentList = Array.isArray(sData) ? sData : sData.results ?? [];
        setStudents(studentList);

        // Fetch existing marks
        const { data: mData } = await api.get(
          `/assessment-marks/?assessment_id=${assessmentId}&section_id=${sectionId}`
        );
        const marksArray = Array.isArray(mData) ? mData : mData.results ?? [];

        // Build marks lookup: { "studentId-questionId": value }
        const marksMap = {};
        marksArray.forEach((m) => {
          const key = `${m.student_id || m.student}-${m.question_id || m.question}`;
          marksMap[key] = m.marks_obtained ?? '';
        });
        setMarks(marksMap);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load marks data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [sectionId, assessmentId]);

  const handleMarkChange = (studentId, questionId, value) => {
    const key = `${studentId}-${questionId}`;
    setMarks({ ...marks, [key]: value });
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const scores = [];
      students.forEach((student) => {
        const studentId = student.id || student.student_id;
        questions.forEach((q) => {
          const key = `${studentId}-${q.id}`;
          if (marks[key] !== undefined && marks[key] !== '') {
            scores.push({
              student: studentId,
              question: q.id,
              marks_obtained: parseFloat(marks[key]),
            });
          }
        });
      });

      await api.post('/assessment-marks/', { scores });
      setSuccess('Marks saved successfully.');
    } catch (err) {
      const data = err.response?.data;
      const message =
        typeof data === 'string' ? data : data?.detail || 'Failed to save marks.';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  return (
    <div className="mx-auto max-w-full px-4 py-8">
      <Link
        to={`/sections/${sectionId}/assessments`}
        className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
      >
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Assessments
      </Link>

      <h1 className="mb-8 text-3xl font-bold text-slate-800">Marks Entry</h1>

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
          {success}
        </div>
      )}

      {questions.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No questions defined for this assessment. Please add questions first.
        </div>
      ) : students.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
          No students enrolled in this section.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="sticky left-0 z-10 bg-slate-50 px-4 py-3 font-semibold">Student</th>
                  {questions.map((q, idx) => (
                    <th key={q.id} className="px-4 py-3 text-center font-semibold">
                      Q{idx + 1}
                      <span className="block text-xs font-normal text-slate-500">({q.marks})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => {
                  const studentId = student.id || student.student_id;
                  return (
                    <tr key={studentId} className="transition hover:bg-slate-50">
                      <td className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-slate-800">
                        {student.name || student.username || student.roll_number || `Student ${studentId}`}
                      </td>
                      {questions.map((q) => {
                        const key = `${studentId}-${q.id}`;
                        return (
                          <td key={q.id} className="px-4 py-3 text-center">
                            <input
                              type="number"
                              min="0"
                              max={q.marks}
                              step="0.5"
                              value={marks[key] ?? ''}
                              onChange={(e) => handleMarkChange(studentId, q.id, e.target.value)}
                              className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-center text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-blue-600 px-8 py-2.5 font-semibold text-white shadow transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Marks'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
