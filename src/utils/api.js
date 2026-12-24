import { withBase } from './paths';
// API Client Helper for Public & Admin HTTP Requests

const getHeaders = (isJson = true) => {
  const headers = {};
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  async get(url) {
    const res = await fetch(withBase(url), { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch data');
    return data;
  },

  async post(url, body) {
    const res = await fetch(withBase(url), {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async put(url, body) {
    const res = await fetch(withBase(url), {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  async delete(url) {
    const res = await fetch(withBase(url), {
      method: 'DELETE',
      headers: getHeaders()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Delete failed');
    return data;
  },

  async upload(url, formData) {
    const headers = getHeaders(false); // Let browser set Content-Type header with boundary
    const res = await fetch(withBase(url), {
      method: 'POST',
      headers,
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  }
};
