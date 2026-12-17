const API_BASE = '/api';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request gagal (${res.status})`);
  }
  return data;
}

export async function fetchTemplates() {
  const res = await fetch(`${API_BASE}/templates`);
  return handleResponse(res);
}

export async function uploadTemplate({ file, title, category }) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', title);
  formData.append('category', category);

  const res = await fetch(`${API_BASE}/templates`, {
    method: 'POST',
    body: formData,
  });
  return handleResponse(res);
}

export async function deleteTemplate(id) {
  const res = await fetch(`${API_BASE}/templates/${id}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export function getTemplateDownloadUrl(id) {
  return `${API_BASE}/templates/${id}/download`;
}
