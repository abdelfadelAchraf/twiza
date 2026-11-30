import api from './api';

export const getMyNotificationsRequest = () =>
  api.get('/notifications/me').then((res) => res.data);

export const markNotificationAsReadRequest = (id) =>
  api.patch(`/notifications/${id}/read`).then((res) => res.data);

export const markAllNotificationsAsReadRequest = () =>
  api.patch('/notifications/read-all').then((res) => res.data);
