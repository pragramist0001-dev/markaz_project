import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getDailySessionKey, getJwtSecret } from './security';

// To extend Request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const authenticateAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Unauthorized: No token provided' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as any;
    if (decoded?.portalUserId) {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }
    if (
      process.env.NODE_ENV !== 'test' &&
      decoded?.loginDay &&
      decoded.loginDay !== getDailySessionKey()
    ) {
      res.status(401).json({ error: 'Kunlik sessiya muddati tugagan. Qaytadan kiring.' });
      return;
    }
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
