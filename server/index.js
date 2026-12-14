import 'dotenv/config';
import app from './src/app.js';
import connectDatabase from './src/config/database.js';

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);

  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI is not set. The server is running without a database connection.');
    return;
  }

  connectDatabase().catch((error) => {
    const errorCode = error.cause?.code || error.code || 'unknown';
    console.error(
      `Could not connect to MongoDB (${error.name}; code: ${errorCode}). Check the URI, database user, and Atlas IP access list.`,
    );
  });
});
