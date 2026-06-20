import { Link } from 'react-router-dom'

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center">
      <h1 className="text-4xl font-bold text-slate-900">403</h1>
      <p className="mt-2 text-lg text-slate-600">You don't have permission to access this page.</p>
      <Link to="/login" className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
        Back to Login
      </Link>
    </div>
  )
}
