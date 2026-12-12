import api from './api';

export const getSimilarSkillsRequest = (id) =>
    api.get(`/skills/${id}/similar`).then((res) => res.data);

// POST /api/skills — créer une annonce
export const createSkillRequest = (payload) =>
    api.post('/skills', payload).then((res) => res.data);

// GET /api/skills — liste avec filtres et pagination
export const getSkillsRequest = (params) =>
    api.get('/skills', { params }).then((res) => res.data);

// GET /api/skills/:id — détail d'une annonce
export const getSkillByIdRequest = (id) =>
    api.get(`/skills/${id}`).then((res) => res.data);

// PUT /api/skills/:id — modifier une annonce
export const updateSkillRequest = (id, payload) =>
    api.put(`/skills/${id}`, payload).then((res) => res.data);

// DELETE /api/skills/:id — supprimer une annonce
export const deleteSkillRequest = (id) =>
    api.delete(`/skills/${id}`).then((res) => res.data);
