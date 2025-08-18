// Middleware de admin (placeholder) — si usas express en producción, ajusta para usar Request/Response
import { getUserRole } from '../services/users';

export const adminCheck = async (userId: string): Promise<boolean> => {
    const userRole = await getUserRole(userId);
    return userRole === 'admin';
};

// Si necesitas la versión para express, descomenta y ajusta la importación de tipos
// import { Request, Response, NextFunction } from 'express';
// export const adminCheckMiddleware = async (req: Request, res: Response, next: NextFunction) => {
//     const userId = req.body.userId;
//     const isAdmin = await adminCheck(userId);
//     if (isAdmin) next(); else res.status(403).json({ message: 'Access denied. Admins only.' });
// };