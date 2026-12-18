import { getAuthHeaders, getStoredToken } from './authApi';

const API_BASE = '/api';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Request gagal (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function fetchTemplates() {
  const res = await fetch(`${API_BASE}/templates`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
}

export async function uploadTemplate({ file, title, category }) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', title);
  formData.append('category', category);

  const res = await fetch(`${API_BASE}/templates`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });
  return handleResponse(res);
}

export async function deleteTemplate(id) {
  const res = await fetch(`${API_BASE}/templates/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
}

export function getTemplateDownloadUrl(id) {
  const token = getStoredToken();
  return `${API_BASE}/templates/${id}/download${token ? `?token=${encodeURIComponent(token)}` : ''}`;
}
