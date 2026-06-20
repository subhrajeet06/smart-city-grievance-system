import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import LocationPicker from '../../components/map/LocationPicker'
import { complaintApi, uploadApi } from '../../api'
import { COMPLAINT_CATEGORIES } from '../../constants'

export default function CreateComplaint() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '', description: '', category: '',
    location: '', ward: '', latitude: null, longitude: null,
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleLocationChange = (lat, lng) =>
    setForm({ ...form, latitude: lat, longitude: lng })

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm({ ...form, latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => setError('Unable to fetch your location')
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.latitude === null || form.longitude === null) {
      setError('Please select a location on the map')
      return
    }
    setSubmitting(true)
    try {
      let imageUrl = null
      if (imageFile) {
        const uploadRes = await uploadApi.uploadImage(imageFile)
        imageUrl = uploadRes.data.imageUrl
      }
      const res = await complaintApi.create({ ...form, imageUrl })
      setSubmitted(true)
      setTimeout(() => navigate(`/citizen/complaints/${res.data.id}`), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-lg py-16 text-center">
          <div className="mb-4 text-6xl">✅</div>
          <h2 className="text-2xl font-bold text-slate-900">Complaint Submitted!</h2>
          <p className="mt-2 text-slate-500">
            Our AI is now classifying your complaint and routing it to the right department.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4">
            <span className="animate-spin text-2xl">🤖</span>
            <div className="text-left">
              <p className="text-sm font-semibold text-purple-800">Gemini AI Processing…</p>
              <p className="text-xs text-purple-500">Category detection · Priority scoring · Department routing</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-400">Redirecting to complaint details…</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold text-slate-900">Submit a New Complaint</h1>
        <p className="mt-1 text-sm text-slate-500">
          Describe the issue and pin its location. Gemini AI will automatically classify
          the category, set priority, and route it to the right department.
        </p>

        {/* AI notice banner */}
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-purple-200 bg-purple-50 px-4 py-3">
          <span className="mt-0.5 text-lg">🤖</span>
          <div>
            <p className="text-sm font-semibold text-purple-800">AI-Powered Classification</p>
            <p className="text-xs text-purple-500">
              Category selection is optional — Gemini AI will auto-detect the category, priority
              (Low / Medium / High / Critical), and assign the correct department automatically.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {/* Title */}
          <FormField label="Complaint Title" required>
            <input type="text" name="title" required value={form.title} onChange={handleChange}
              placeholder="e.g. Large pothole blocking lane on MG Road"
              className={inputCls} />
          </FormField>

          {/* Description */}
          <FormField label="Description" required>
            <textarea name="description" required rows={4} value={form.description} onChange={handleChange}
              placeholder="Describe the issue in detail — the more information, the better the AI classification…"
              className={inputCls} />
          </FormField>

          {/* Category — optional hint */}
          <FormField label="Category (optional — AI will auto-detect)">
            <select name="category" value={form.category} onChange={handleChange} className={inputCls}>
              <option value="">Let AI decide</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </FormField>

          {/* Location + Ward */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Address / Landmark (optional)">
              <input type="text" name="location" value={form.location} onChange={handleChange}
                placeholder="Near City Park, 5th Avenue" className={inputCls} />
            </FormField>
            <FormField label="Ward / Zone (optional)">
              <input type="text" name="ward" value={form.ward} onChange={handleChange}
                placeholder="e.g. Ward 12 / Saheed Nagar" className={inputCls} />
            </FormField>
          </div>

          {/* Map */}
          <FormField label="Select Location on Map" required>
            <div className="mb-1 flex justify-end">
              <button type="button" onClick={handleUseMyLocation}
                className="text-xs font-medium text-primary hover:underline">
                Use my current location
              </button>
            </div>
            <LocationPicker latitude={form.latitude} longitude={form.longitude} onChange={handleLocationChange} />
            {form.latitude !== null && (
              <p className="mt-1 text-xs text-slate-500">
                Selected: {Number(form.latitude).toFixed(6)}, {Number(form.longitude).toFixed(6)}
              </p>
            )}
          </FormField>

          {/* Image */}
          <FormField label="Upload Image (optional — helps AI detection)">
            <input type="file" accept="image/jpeg,image/jpg,image/png" onChange={handleImageChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                file:mr-3 file:rounded file:border-0 file:bg-primary-50 file:px-3 file:py-1
                file:text-xs file:font-medium file:text-primary-700" />
            {imagePreview && (
              <img src={imagePreview} alt="Preview"
                className="mt-3 h-40 w-auto rounded-md border border-slate-200 object-cover" />
            )}
          </FormField>

          <button type="submit" disabled={submitting}
            className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white
              transition hover:bg-primary-700 disabled:opacity-60">
            {submitting ? 'Submitting…' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  )
}

const inputCls = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}{required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}
