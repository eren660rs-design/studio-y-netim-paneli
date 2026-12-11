// Enstrüman envanterini okur, ekler, günceller, arıza durumunu değiştirir ve siler.
import { request } from '../api.js';

function toInstrumentBody(values) {
  return {
    name: values.name.trim(),
    kind: values.kind,
    roomId: values.roomId,
    count: Number(values.count),
  };
}

export function getInstruments({ roomId, kind } = {}, options) {
  const query = new URLSearchParams();
  if (roomId) query.set('roomId', roomId);
  if (kind) query.set('kind', kind);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/instruments/getInstruments${suffix}`, options);
}

export function createInstrument(values) {
  return request('/api/instruments/createInstrument', { method: 'POST', body: toInstrumentBody(values) });
}

export function updateInstrument(instrumentId, values) {
  return request(`/api/instruments/updateInstrument/${instrumentId}`, {
    method: 'PUT',
    body: toInstrumentBody(values),
  });
}

// ok: true → çalışıyor, false → bakımda / arızalı.
export function updateInstrumentStatus(instrumentId, ok) {
  return request(`/api/instruments/updateInstrumentStatus/${instrumentId}`, { method: 'PUT', body: { ok } });
}

export function deleteInstrument(instrumentId) {
  return request(`/api/instruments/deleteInstrument/${instrumentId}`, { method: 'DELETE' });
}
