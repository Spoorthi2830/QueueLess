import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isValidEmail, isValidPassword, normalizeEmail } from '../utils/authValidation.js';

const router = Router();
const passwordSaltRounds = 10;

router.post('/register', async (request, response) => {
  const { email, password } = request.body || {};
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail)) {
    return response.status(400).json({ message: 'Enter a valid email address.' });
  }

  if (!isValidPassword(password)) {
    return response.status(400).json({
      message: 'Password must be at least 8 characters and no more than 72 bytes.',
    });
  }

  try {
    const existingUser = await User.findOne({ email: normalizedEmail }).select('_id');

    if (existingUser) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, passwordSaltRounds);
    const user = await User.create({ email: normalizedEmail, password: passwordHash });

    return response.status(201).json({
      message: 'Registration successful.',
      user: { id: user._id.toString(), email: user.email },
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' });
    }

    console.error('Registration failed:', error.name);
    return response.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

router.post('/login', async (request, response) => {
  const { email, password } = request.body || {};
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail) || typeof password !== 'string' || password.length === 0) {
    return response.status(400).json({ message: 'Enter a valid email address and password.' });
  }

  try {
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return response.status(401).json({ message: 'Invalid email or password.' });
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      return response.status(500).json({ message: 'Authentication is not configured.' });
    }

    const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, { expiresIn: '1h' });

    return response.status(200).json({
      message: 'Login successful.',
      token,
      user: { id: user._id.toString(), email: user.email },
    });
  } catch (error) {
    console.error('Login failed:', error.name);
    return response.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

export default router;
