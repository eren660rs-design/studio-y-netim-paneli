// Öğretmen listesini okur, ekler, günceller ve siler.
import { request } from '../api.js';

function toTeacherBody(values) {
  return {
    name: values.name.trim(),
    instrument: values.instrument,
    roomId: values.roomId,
    phone: values.phone?.trim() ?? '',
  };
}

export function getTeachers(options) {
  return request('/api/teachers/getTeachers', options);
}

export function getTeacherById(teacherId, options) {
  return request(`/api/teachers/getTeacherById/${teacherId}`, options);
}

export function createTeacher(values) {
  return request('/api/teachers/createTeacher', { method: 'POST', body: toTeacherBody(values) });
}

export function updateTeacher(teacherId, values) {
  return request(`/api/teachers/updateTeacher/${teacherId}`, { method: 'PUT', body: toTeacherBody(values) });
}

export function deleteTeacher(teacherId) {
  return request(`/api/teachers/deleteTeacher/${teacherId}`, { method: 'DELETE' });
}
