import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import User from "../modules/auth/auth.model.js";

// Middleware qui verifie que l'utilisateur est connecte
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // On cherche le token dans les cookies
  token = req.cookies.jwt;

  if (!token) {
    res.status(401);
    throw new Error("Non autorise - aucun token fourni");
  }

  try {
    // On verifie et decode le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // On recupere l'utilisateur depuis la BD (sans le mot de passe)
    req.user = await User.findById(decoded.userId).select("-motDePasse");

    if (!req.user) {
      res.status(401);
      throw new Error("Non autorise - utilisateur introuvable");
    }

    next();
  } catch (error) {
    res.status(401);
    throw new Error("Non autorise - token invalide");
  }
});

// Middleware qui verifie le role de l'utilisateur
const autoriser = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error(`Acces refuse - role "${req.user.role}" non autorise`);
    }
    next();
  };
};

export { protect, autoriser };
