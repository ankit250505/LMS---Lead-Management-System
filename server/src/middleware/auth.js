import jwt from 'jsonwebtoken';

// Lets a request through only if it carries a valid login cookie.
export function requireAuth(req, res, next) {
  try {
    req.operator = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Please log in' });
  }
}
