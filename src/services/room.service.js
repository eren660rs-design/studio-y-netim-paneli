// Salonları (Gitar, Piyano, Davul, Kayıt) okur ve saatlik ücretini günceller.
import { request } from '../api.js';

export function getRooms(options) {
  return request('/api/rooms/getRooms', options);
}

export function getRoomById(roomId, options) {
  return request(`/api/rooms/getRoomById/${roomId}`, options);
}

export function updateRoomPrice(roomId, price) {
  return request(`/api/rooms/updateRoomPrice/${roomId}`, {
    method: 'PUT',
    body: { price: Number(price) },
  });
}
