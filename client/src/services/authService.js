import api from './api';

export async function fetchCsrfToken() {
  const { data } = await api.get('/auth/csrf-token');
  return data.data;
}

export async function loginRequest({ identifier, password }) {
  const { data } = await api.post('/auth/login', { identifier, password });
  return data.data;
}

export async function logoutRequest() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function getCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data;
}

export async function updateMyProfile({ name }) {
  const { data } = await api.patch('/auth/me', { name });
  return data.data;
}

export async function forgotPasswordRequest(identifier) {
  const { data } = await api.post('/auth/forgot-password', { identifier });
  return data;
}

export async function resetPasswordRequest({ token, newPassword }) {
  const { data } = await api.post(`/auth/reset-password/${token}`, {
    newPassword,
  });
  return data;
}
