import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <header className="flex items-center justify-between px-6 py-4 md:px-12">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white font-bold">
            SC
          </div>
          <span className="text-lg font-semibold text-slate-800">Smart City Grievance</span>
        </div>
        <div className="flex gap-3">
          <Link
            to="/login"
            className="rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary transition hover:bg-primary-50"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
          >
            Register
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-6 py-20 text-center md:py-32">
        <h1 className="text-4xl font-bold text-slate-900 md:text-5xl">
          Report Civic Issues. <span className="text-primary">Track Resolutions.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          A unified platform for citizens to report potholes, garbage, water leaks, streetlight
          failures and more — and for city departments to resolve them efficiently and transparently.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            to="/register"
            className="rounded-md bg-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-primary-700"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="rounded-md border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Sign In
          </Link>
        </div>

        <div className="mt-16 grid w-full grid-cols-1 gap-6 md:grid-cols-3">
          <FeatureCard
            icon="📍"
            title="Pinpoint Issues"
            description="Mark exact complaint locations on an interactive map for faster resolution."
          />
          <FeatureCard
            icon="📊"
            title="Track Progress"
            description="Follow your complaint from submission through to resolution in real time."
          />
          <FeatureCard
            icon="🏛️"
            title="Department Routing"
            description="Complaints are assigned directly to the responsible city department."
          />
        </div>
      </main>
    </div>
  )
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 text-left shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-secondary-50 text-xl">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
    </div>
  )
}
