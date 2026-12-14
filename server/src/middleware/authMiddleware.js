import jwt from 'jsonwebtoken';

const authenticateToken = (request, response, next) => {
  const authorizationHeader = request.get('authorization');

  if (!authorizationHeader?.startsWith('Bearer ')) {
    return response.status(401).json({ message: 'A bearer token is required.' });
  }

  const token = authorizationHeader.slice('Bearer '.length).trim();

  if (!token) {
    return response.status(401).json({ message: 'A bearer token is required.' });
  }

  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    return response.status(500).json({ message: 'Authentication is not configured.' });
  }

  try {
    const decodedToken = jwt.verify(token, jwtSecret);

    if (!decodedToken || typeof decodedToken !== 'object' || !decodedToken.userId) {
      return response.status(401).json({ message: 'The token is invalid or expired.' });
    }

    request.userId = decodedToken.userId;
    return next();
  } catch {
    return response.status(401).json({ message: 'The token is invalid or expired.' });
  }
};

export default authenticateToken;
