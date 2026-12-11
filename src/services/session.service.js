// Seansları (Ders, Prova, Kayıt, Mix) okur, oluşturur, günceller ve siler.
import { request } from '../api.js';

export function getTodaySessions(options) {
  return request('/api/sessions/getTodaySessions', options);
}

export function getSessions({ date, roomId, type } = {}, options) {
  // Tarih, salon veya hizmet türü seçilmişse adrese filtre olarak eklenir.
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (roomId) query.set('roomId', roomId);
  if (type) query.set('type', type);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/sessions/getSessions${suffix}`, options);
}

export function getSessionById(sessionId, options) {
  return request(`/api/sessions/getSessionById/${sessionId}`, options);
}

// Formdaki değerleri API’nin beklediği biçime çevirir.
function toSessionBody(values) {
  return {
    date: values.date,
    time: values.time,
    student: values.student.trim(),
    roomId: values.roomId,
    type: values.type,
    hours: Number(values.hours),
    teacher: values.teacher || '—',
    price: Number(values.price),
  };
}

export function createSession(values) {
  return request('/api/sessions/createSession', { method: 'POST', body: toSessionBody(values) });
}

export function updateSession(sessionId, values) {
  return request(`/api/sessions/updateSession/${sessionId}`, { method: 'PUT', body: toSessionBody(values) });
}

export function deleteSession(sessionId) {
  return request(`/api/sessions/deleteSession/${sessionId}`, { method: 'DELETE' });
}
