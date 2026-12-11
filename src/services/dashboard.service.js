// Genel Bakış sayfasındaki kartların ve grafiklerin verisini API’den alır.
import { request } from '../api.js';

export function getDashboardSummary(options) {
  return request('/api/dashboard/getDashboardSummary', options);
}

// Haftalık seans sayıları (Pzt–Paz).
export function getWeeklySessions(options) {
  return request('/api/dashboard/getWeeklySessions', options);
}

// Son 6 ayın kazancı ve devam eden ayın toplamı.
export function getMonthlyRevenue(options) {
  return request('/api/dashboard/getMonthlyRevenue', options);
}
