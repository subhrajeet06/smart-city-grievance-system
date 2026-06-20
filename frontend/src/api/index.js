import api from './axios'

export const complaintApi = {
  create:     (data)   => api.post('/complaints', data),
  getAll:     (params) => api.get('/complaints', { params }),
  getById:    (id)     => api.get(`/complaints/${id}`),
  getTracking:(id)     => api.get(`/complaints/${id}/tracking`),
  getHistory: (id)     => api.get(`/complaints/${id}/history`),
  getEscalations: (id) => api.get(`/complaints/${id}/escalations`),
  update:     (id, data) => api.put(`/complaints/${id}`, data),
  delete:     (id)     => api.delete(`/complaints/${id}`),
}

export const uploadApi = {
  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

export const departmentApi = {
  getAll:    ()          => api.get('/departments'),
  getById:   (id)        => api.get(`/departments/${id}`),
  create:    (data)      => api.post('/departments', data),
  update:    (id, data)  => api.put(`/departments/${id}`, data),
  delete:    (id)        => api.delete(`/departments/${id}`),
}

export const adminApi = {
  assignComplaint: (data)         => api.put('/admin/assign-complaint', data),
  reassignComplaint: (data)       => api.post('/admin/reassign', data),
  getOfficers:     (departmentId) => api.get('/admin/officers', { params: { departmentId } }),
  createOfficer:   (data)         => api.post('/admin/officers', data),
  getStatistics:   ()             => api.get('/admin/statistics'),
}

export const officerApi = {
  getAssignedComplaints: (params) => api.get('/officer/assigned-complaints', { params }),
  updateStatus: (complaintId, data) =>
    api.put(`/officer/update-status/${complaintId}`, data),
}

export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
}

export const publicApi = {
  getDashboard: () => api.get('/public/dashboard'),
}
