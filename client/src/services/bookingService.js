import api from './api';

export const createBookingRequest = (payload) =>
  api.post('/bookings', payload).then((res) => res.data);

export const getMyBookingsRequest = (params) =>
  api.get('/bookings/me', { params }).then((res) => res.data);

export const getBookingByIdRequest = (id) =>
  api.get(`/bookings/${id}`).then((res) => res.data);

export const acceptBookingRequest = (id) =>
  api.patch(`/bookings/${id}/accept`).then((res) => res.data);

export const refuseBookingRequest = (id) =>
  api.patch(`/bookings/${id}/refuse`).then((res) => res.data);

export const cancelBookingRequest = (id) =>
  api.patch(`/bookings/${id}/cancel`).then((res) => res.data);

export const completeBookingRequest = (id) =>
  api.patch(`/bookings/${id}/complete`).then((res) => res.data);
