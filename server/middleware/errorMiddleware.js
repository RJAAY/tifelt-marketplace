// Middleware pour les routes inexistantes (404)
const notFound = (req, res, next) => {
  const error = new Error(`Route introuvable : ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Middleware general de gestion des erreurs
const errorHandler = (err, req, res, next) => {
  // Si le status est 200 alors qu'il y a une erreur, on met 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    message: err.message,
    // En developpement on affiche la stack trace, en production non
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

export { notFound, errorHandler };
