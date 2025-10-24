export function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.user) return next();
  req.session.error = 'Please login to continue.';
  return res.redirect('/login');
}

export function ensureRole(role) {
  return function (req, res, next) {
    if (req.session && req.session.user && req.session.user.role === role) return next();
    return res.status(403).render('error', { message: 'Forbidden', error: { status: 403 } });
  };
}



