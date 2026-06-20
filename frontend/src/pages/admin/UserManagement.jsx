import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { adminApi, departmentApi } from '../../api'

export default function UserManagement() {
  const [departments, setDepartments] = useState([])
  const [officers, setOfficers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', departmentId: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = () => {
    setLoading(true)
    Promise.all([departmentApi.getAll(), adminApi.getOfficers()])
      .then(([dRes, oRes]) => {
        setDepartments(dRes.data)
        setOfficers(oRes.data)
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setFieldErrors({})
    setSuccess('')

    if (!form.departmentId) {
      setFormError('Please select a department')
      return
    }

    setSubmitting(true)
    try {
      await adminApi.createOfficer({ ...form, departmentId: Number(form.departmentId) })
      setForm({ name: '', email: '', phone: '', password: '', departmentId: '' })
      setSuccess('Officer account created successfully')
      loadData()
    } catch (err) {
      if (err.response?.data?.fieldErrors) {
        setFieldErrors(err.response.data.fieldErrors)
      } else {
        setFormError(err.response?.data?.message || 'Failed to create officer account')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
      <p className="text-sm text-slate-500">Create Department Officer accounts and view existing officers.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">Officers</h2>
            </div>
            {loading ? (
              <p className="px-5 py-6 text-sm text-slate-500">Loading...</p>
            ) : error ? (
              <p className="px-5 py-6 text-sm text-red-600">{error}</p>
            ) : officers.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">No officers created yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Department</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {officers.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-800">{o.name}</td>
                        <td className="px-5 py-3 text-slate-600">{o.email}</td>
                        <td className="px-5 py-3 text-slate-600">{o.departmentName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Add Officer</h2>

            {formError && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {formError}
              </div>
            )}
            {success && (
              <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <Field label="Full Name" name="name" value={form.name} onChange={handleChange} error={fieldErrors.name} />
              <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={fieldErrors.email} />
              <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} error={fieldErrors.phone} placeholder="10-digit mobile number" />
              <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={fieldErrors.password} placeholder="At least 6 characters" />

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
                <select
                  name="departmentId"
                  value={form.departmentId}
                  onChange={handleChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Create Officer'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function Field({ label, name, type = 'text', value, onChange, error, placeholder }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-400' : 'border-slate-300 focus:border-primary focus:ring-primary'
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
