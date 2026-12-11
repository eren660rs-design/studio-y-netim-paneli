// Öğrenci ve grup kayıtlarını okur, ekler, günceller ve siler.
import { request } from '../api.js';

function toStudentBody(values) {
  return {
    name: values.name.trim(),
    instrument: values.instrument,
    roomId: values.roomId,
    phone: values.phone?.trim() ?? '',
  };
}

export function getStudents(options) {
  return request('/api/students/getStudents', options);
}

export function getStudentById(studentId, options) {
  return request(`/api/students/getStudentById/${studentId}`, options);
}

export function createStudent(values) {
  return request('/api/students/createStudent', { method: 'POST', body: toStudentBody(values) });
}

export function updateStudent(studentId, values) {
  return request(`/api/students/updateStudent/${studentId}`, { method: 'PUT', body: toStudentBody(values) });
}

// Öğrenciyi aktif / pasif yapar.
export function updateStudentStatus(studentId, active) {
  return request(`/api/students/updateStudentStatus/${studentId}`, { method: 'PUT', body: { active } });
}

export function deleteStudent(studentId) {
  return request(`/api/students/deleteStudent/${studentId}`, { method: 'DELETE' });
}
