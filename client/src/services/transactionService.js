import api from './api';

export const getMyTransactionsRequest = () =>
  api.get('/transactions/me').then((res) => res.data);
