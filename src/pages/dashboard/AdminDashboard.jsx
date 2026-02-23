import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data: res } = await api.get('/admin_dashboard/');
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

  const stats = [
    { label: 'Programs', value: data?.programs?.Total ?? 0, color: 'bg-blue-600', link: '/admin/programs' },
    { label: 'Courses', value: data?.courses?.Total ?? 0, color: 'bg-indigo-600', link: '/admin/courses' },
    { label: 'Sections', value: data?.sections?.Total ?? 0, color: 'bg-cyan-600', link: '/sections' },
    { label: 'Users', value: data?.users?.Total ?? 0, color: 'bg-purple-600', link: '/admin/users' },
  ];

  const quickLinks = [
    { label: 'Manage Programs', to: '/admin/programs' },
    { label: 'Manage Courses', to: '/admin/courses' },
    { label: 'View Sections', to: '/sections' },
    { label: 'User Management', to: '/admin/users' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-800">Admin Dashboard</h1>

      {/* Stats Cards */}
      <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.link}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">{stat.value}</p>
          </Link>
        ))}
      </div>

      {/* Detail Cards */}
      <div className="mb-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Programs by type */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-700">Programs by Type</h3>
          <div className="space-y-2">
            {Object.entries(data?.programs || {}).filter(([k]) => k !== 'Total').map(([type, count]) => (
              <div key={type} className="flex justify-between text-sm">
                <span className="text-slate-600">{type}</span>
                <span className="font-medium text-slate-800">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sections status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-700">Section Status</h3>
          <div className="space-y-2">
            {Object.entries(data?.sections || {}).filter(([k]) => k !== 'Total').map(([status, count]) => (
              <div key={status} className="flex justify-between text-sm">
                <span className="text-slate-600">{status}</span>
                <span className="font-medium text-slate-800">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Users by role */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-700">Users by Role</h3>
          <div className="space-y-2">
            {Object.entries(data?.users || {}).filter(([k]) => k !== 'Total').map(([role, count]) => (
              <div key={role} className="flex justify-between text-sm">
                <span className="text-slate-600">{role}</span>
                <span className="font-medium text-slate-800">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <h2 className="mb-4 text-xl font-semibold text-slate-800">Quick Links</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-5 py-4 text-slate-700 transition hover:border-blue-300 hover:shadow-sm"
          >
            <span className="font-medium">{link.label}</span>
            <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
