// Ödeme ve fatura kayıtlarını okur, ekler, ödendi durumunu değiştirir ve siler.
import { request } from '../api.js';

export function getPayments({ paid, from, to } = {}, options) {
  // paid: true/false, from/to: 'YYYY-MM-DD'
  const query = new URLSearchParams();
  if (paid !== undefined) query.set('paid', String(paid));
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  const suffix = query.size ? `?${query}` : '';
  return request(`/api/payments/getPayments${suffix}`, options);
}

export function getPaymentById(paymentId, options) {
  return request(`/api/payments/getPaymentById/${paymentId}`, options);
}

// Fatura numarası (no) sunucuda verilir.
export function createPayment(values) {
  return request('/api/payments/createPayment', {
    method: 'POST',
    body: {
      client: values.client.trim(),
      service: values.service,
      amount: Number(values.amount),
      date: values.date,
    },
  });
}

export function updatePaymentStatus(paymentId, paid) {
  return request(`/api/payments/updatePaymentStatus/${paymentId}`, { method: 'PUT', body: { paid } });
}

export function deletePayment(paymentId) {
  return request(`/api/payments/deletePayment/${paymentId}`, { method: 'DELETE' });
}
