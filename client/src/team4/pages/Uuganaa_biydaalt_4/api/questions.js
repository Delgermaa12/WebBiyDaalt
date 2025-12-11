import { apiFetch } from './client.js';

export async function uploadImage(file) {
  const form = new FormData();
  form.append('my_file', file);
  return apiFetch('/api/user/questions/upload-image', {
    method: 'POST',
    body: form,
  });
}

export async function addQuestion(payload) {
  return apiFetch('/api/user/questions/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}



export async function getQuestions() {
  return apiFetch('/api/admin/questions/get', { method: 'GET' });
}

export async function updateQuestion(id, payload) {
  return apiFetch(`/api/admin/questions/edit/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function deleteQuestion(id) {
  return apiFetch(`/api/admin/questions/delete/${id}`, { method: 'DELETE' });
}
