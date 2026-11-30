import api from './api';

export const createReviewRequest = (data) =>
  api.post('/reviews', data).then((res) => res.data);

export const getUserReviewsRequest = (userId) =>
  api.get(`/reviews/user/${userId}`).then((res) => res.data);

export const getMyReviewsRequest = () =>
  api.get('/reviews/me').then((res) => res.data);

export const getBookingReviewsRequest = (bookingId) =>
  api.get(`/reviews/booking/${bookingId}`).then((res) => res.data);
