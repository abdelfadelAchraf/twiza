import api from './api';

export const updateMyProfile = (payload) =>
  api.put('/users/me', payload).then((res) => res.data);

export const getPublicProfile = (id) =>
  api.get(`/users/${id}`).then((res) => res.data);
