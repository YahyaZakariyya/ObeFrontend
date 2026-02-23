import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SectionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSection = async () => {
      try {
        const { data } = await api.get(`/sections/${id}/`);
        setSection(data);
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to load section details.');
      } finally {
        setLoading(false);
      }
    };
    fetchSection();
  }, [id]);

  if (loading) return <LoadingSpinner size="lg" className="min-h-[60vh]" />;

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800">{error}</div>
      </div>
    );
  }

  const isFaculty = user?.role === 'faculty' || user?.role === 'admin';

  const navLinks = [
    { label: 'Assessments', to: `/sections/${id}/assessments` },
    { label: 'Breakdown', to: `/sections/${id}/breakdown` },
    ...(isFaculty ? [{ label: 'Students', to: `/sections/${id}/students` }] : []),
    { label: 'Traditional Results', to: `/sections/${id}/results` },
    { label: 'OBE Results', to: `/sections/${id}/obe-results` },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/sections" className="mb-6 inline-flex items-center text-sm text-blue-600 hover:text-blue-800">
        <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Sections
      </Link>

      {/* Section Info Card */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-800">
          {section.course_name || section.course} &mdash; Section {section.section}
        </h1>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">Semester</p>
            <p className="text-slate-800">{section.semester}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">Batch</p>
            <p className="text-slate-800">{section.batch}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">Year</p>
            <p className="text-slate-800">{section.year}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-slate-500">Faculty</p>
            <p className="text-slate-800">{section.faculty_name || section.faculty || 'N/A'}</p>
          </div>
          {section.student_count !== undefined && (
            <div>
              <p className="text-xs font-medium uppercase text-slate-500">Students</p>
              <p className="text-slate-800">{section.student_count}</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {navLinks.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-6 py-5 text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            <span className="font-semibold">{link.label}</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
