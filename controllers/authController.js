import { body, validationResult } from 'express-validator';
import User from '../models/User.js';

export const showSignup = (req, res) => {
  res.render('auth/signup', { errors: [], old: {} });
};

export const showLogin = (req, res) => {
  res.render('auth/login', { errors: [], old: {} });
};

export const validateSignup = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

export const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('auth/signup', { errors: errors.array(), old: req.body });
  }
  const { name, email, password } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).render('auth/signup', { errors: [{ msg: 'Email already in use' }], old: req.body });
    }
    const user = await User.create({ name, email, password, role: 'user' });
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    req.session.success = 'Welcome! Your account has been created.';
    res.redirect('/');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const validateLogin = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
];

export const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('auth/login', { errors: errors.array(), old: req.body });
  }
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }], old: req.body });
    }
    const ok = await user.comparePassword(password);
    if (!ok) {
      return res.status(400).render('auth/login', { errors: [{ msg: 'Invalid credentials' }], old: req.body });
    }
    req.session.user = { id: user._id, name: user.name, email: user.email, role: user.role };
    req.session.success = 'Logged in successfully';
    res.redirect('/');
  } catch (err) {
    res.status(500).render('error', { message: err.message, error: err });
  }
};

export const logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
};


