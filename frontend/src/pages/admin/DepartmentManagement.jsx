import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { departmentApi } from '../../api'

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [form, setForm] = useState({ name: '', description: '' })
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadDepartments = () => {
    setLoading(true)
    departmentApi
      .getAll()
      .then((res) => setDepartments(res.data))
      .catch(() => setError('Failed to load departments'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadDepartments()
  }, [])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleEdit = (dept) => {
    setEditingId(dept.id)
    setForm({ name: dept.name, description: dept.description || '' })
    setFormError('')
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setForm({ name: '', description: '' })
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (!form.name.trim()) {
      setFormError('Department name is required')
      return
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await departmentApi.update(editingId, form)
      } else {
        await departmentApi.create(form)
      }
      setForm({ name: '', description: '' })
      setEditingId(null)
      loadDepartments()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save department')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department? This cannot be undone.')) return
    try {
      await departmentApi.delete(id)
      loadDepartments()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete department')
    }
  }

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">Department Management</h1>
      <p className="text-sm text-slate-500">Manage the city departments that complaints get routed to.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            {loading ? (
              <p className="px-5 py-6 text-sm text-slate-500">Loading...</p>
            ) : error ? (
              <p className="px-5 py-6 text-sm text-red-600">{error}</p>
            ) : departments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">No departments yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-5 py-3">Description</th>
                      <th className="px-5 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {departments.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-800">{d.name}</td>
                        <td className="px-5 py-3 text-slate-600">{d.description || '—'}</td>
                        <td className="px-5 py-3 text-right">
                          <button onClick={() => handleEdit(d)} className="mr-3 font-medium text-primary hover:underline">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(d.id)} className="font-medium text-red-600 hover:underline">
                            Delete
                          </button>
                        </td>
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
            <h2 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Department' : 'Add Department'}
            </h2>

            {formError && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
                >
                  {submitting ? 'Saving...' : editingId ? 'Update' : 'Add'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
