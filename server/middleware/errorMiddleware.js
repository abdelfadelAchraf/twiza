export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route introuvable : ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, req, res, _next) => {
  let status = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Erreur serveur';

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'champ';
    message = `Cette valeur existe déjà (${field})`;
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Identifiant invalide';
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Token invalide';
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Session expirée, veuillez vous reconnecter';
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
