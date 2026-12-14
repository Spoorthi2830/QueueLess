import mongoose from 'mongoose';

const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not set. Add it to the server .env file.');
  }

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.name);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection was lost.');
  });

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas.');
};

export default connectDatabase;
