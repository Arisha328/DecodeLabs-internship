/**
 * api.js
 * Thin wrapper around fetch() for every backend endpoint. Every function
 * returns the parsed JSON body (which always has the { success, message, data|errors }
 * shape) and never throws for handled HTTP errors -- callers check
 * `result.success` themselves. Network-level failures are rejected.
 */
const API_BASE = '/api/employees';

/**
 * Internal helper: performs the fetch call and always returns parsed JSON,
 * regardless of status code, so the caller can branch on `success`.
 */
async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  let body;
  try {
    body = await response.json();
  } catch (err) {
    // Response wasn't JSON (unexpected) -- synthesize a generic error shape.
    body = { success: false, message: 'Unexpected server response.', errors: {} };
  }
  return body;
}

const EmployeeAPI = {
  /** GET /api/employees?search=&department=&status= */
  getAll(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    const qs = query.toString();
    return request(`${API_BASE}${qs ? `?${qs}` : ''}`, { method: 'GET' });
  },

  /** GET /api/employees/:id */
  getById(id) {
    return request(`${API_BASE}/${id}`, { method: 'GET' });
  },

  /** POST /api/employees */
  create(payload) {
    return request(`${API_BASE}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /** PUT /api/employees/:id */
  update(id, payload) {
    return request(`${API_BASE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  /** DELETE /api/employees/:id */
  remove(id) {
    return request(`${API_BASE}/${id}`, { method: 'DELETE' });
  },

  /** GET /api/employees/stats/summary */
  getStats() {
    return request(`${API_BASE}/stats/summary`, { method: 'GET' });
  },
};
