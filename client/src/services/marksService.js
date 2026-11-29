import api from './api';

function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export async function getMarksList(params = {}) {
  const { data } = await api.get('/marks', { params: cleanParams(params) });
  return data;
}

export async function recordMarks(payload) {
  const { data } = await api.post('/marks', payload);
  return data;
}

export async function updateMarks(id, payload) {
  const { data } = await api.put(`/marks/${id}`, payload);
  return data;
}

export async function deleteMarks(id) {
  const { data } = await api.delete(`/marks/${id}`);
  return data;
}
