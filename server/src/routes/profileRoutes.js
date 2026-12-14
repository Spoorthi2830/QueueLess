import { Router } from 'express';
import authenticateToken from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const router = Router();

router.get('/profile', authenticateToken, async (request, response) => {
  try {
    const user = await User.findById(request.userId).select('_id email');

    if (!user) {
      return response.status(404).json({ message: 'User not found.' });
    }

    return response.status(200).json({
      user: { id: user._id.toString(), email: user.email },
    });
  } catch (error) {
    console.error('Profile lookup failed:', error.name);
    return response.status(500).json({ message: 'Could not load profile. Please try again.' });
  }
});

export default router;
