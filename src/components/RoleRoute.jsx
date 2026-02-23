import useAuth from '../hooks/useAuth';

export default function RoleRoute({ roles = [], children }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return (
      <div className="flex h-full min-h-[60vh] flex-col items-center justify-center">
        <div className="rounded-xl border border-red-200 bg-red-50 px-8 py-10 text-center shadow-sm">
          <svg
            className="mx-auto mb-4 h-12 w-12 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
          <h2 className="mb-2 text-xl font-semibold text-red-800">Access Denied</h2>
          <p className="text-sm text-red-600">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
