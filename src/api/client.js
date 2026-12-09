const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const rawUrl = (
  import.meta.env.VITE_API_URL ||
  (isLocalhost ? 'http://localhost:5000/api' : 'https://petcare360-api.onrender.com/api')
).trim().replace(/\/+$/, '');

const API_BASE_URL = rawUrl.endsWith('/api') ? rawUrl : `${rawUrl}/api`;

const request = async (endpoint, options = {}, timeoutMs = 65000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal,
      ...options
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || `API Error (${response.status})`);
    }
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const apiClient = {
  baseUrl: API_BASE_URL,

  // Health & DB connection status (65s timeout to allow Render Free Web Service cold-start wake-up)
  getHealth: () => request('/health', {}, 65000),

  // Bulk load all collections
  getAllData: () => request('/all', {}, 65000),

  // Pets
  createPet: (pet) => request('/pets', { method: 'POST', body: JSON.stringify(pet) }),
  updatePet: (id, pet) => request(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(pet) }),
  deletePet: (id) => request(`/pets/${id}`, { method: 'DELETE' }),

  // Clinics
  createClinic: (clinic) => request('/clinics', { method: 'POST', body: JSON.stringify(clinic) }),
  updateClinic: (id, clinic) => request(`/clinics/${id}`, { method: 'PUT', body: JSON.stringify(clinic) }),
  deleteClinic: (id) => request(`/clinics/${id}`, { method: 'DELETE' }),

  // Appointments
  createAppointment: (apt) => request('/appointments', { method: 'POST', body: JSON.stringify(apt) }),
  updateAppointmentStatus: (id, status) =>
    request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteAppointment: (id) => request(`/appointments/${id}`, { method: 'DELETE' }),

  // Health Records
  createHealthRecord: (rec) => request('/health-records', { method: 'POST', body: JSON.stringify(rec) }),
  deleteHealthRecord: (id) => request(`/health-records/${id}`, { method: 'DELETE' }),

  // Reminders
  createReminder: (rem) => request('/reminders', { method: 'POST', body: JSON.stringify(rem) }),
  toggleReminder: (id) => request(`/reminders/${id}/toggle`, { method: 'PATCH' }),
  deleteReminder: (id) => request(`/reminders/${id}`, { method: 'DELETE' }),

  // Care Resources
  createResource: (res) => request('/resources', { method: 'POST', body: JSON.stringify(res) }),
  deleteResource: (id) => request(`/resources/${id}`, { method: 'DELETE' }),

  // Admin Operations
  getAdminSummary: () => request('/admin/summary'),
  seedDatabase: (force = false) =>
    request('/admin/seed', { method: 'POST', body: JSON.stringify({ force }) })
};
