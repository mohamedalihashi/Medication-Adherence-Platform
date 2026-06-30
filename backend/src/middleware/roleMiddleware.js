/**
 * Role-Based Access Control.
 * Usage: router.get('/', protect, authorize('admin', 'doctor'), handler)
 */
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error('Not authorized'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    res.status(403);
    return next(new Error(`Access denied. Requires role: ${allowedRoles.join(' or ')}`));
  }

  return next();
};

export default authorize;
