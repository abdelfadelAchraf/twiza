import api from './api';

export const getAdminStatsRequest = () =>
  api.get('/admin/stats').then((res) => res.data);

export const getAdminUsersRequest = (params) =>
  api.get('/admin/users', { params }).then((res) => res.data);

export const updateUserSuspensionRequest = (id, isSuspended) =>
  api.patch(`/admin/users/${id}/suspend`, { isSuspended }).then((res) => res.data);

export const updateUserRoleRequest = (id, role) =>
  api.patch(`/admin/users/${id}/role`, { role }).then((res) => res.data);

export const updateUserCreditsRequest = (id, credits) =>
  api.patch(`/admin/users/${id}/credits`, { credits }).then((res) => res.data);

export const deleteUserRequest = (id) =>
  api.delete(`/admin/users/${id}`).then((res) => res.data);

export const deleteAdminSkillRequest = (id) =>
  api.delete(`/admin/skills/${id}`).then((res) => res.data);
