import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env';

interface AuthPayload {
  sub?: string;
  id?: string;
  userId?: string;
  email?: string;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Authorization token missing.' });
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Invalid authorization header.' });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    const userId = decoded.sub ?? decoded.userId ?? decoded.id;

    if (!userId || !decoded.email) {
      return res.status(401).json({ message: 'Invalid token payload.' });
    }

    req.user = { id: userId, email: decoded.email };
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
