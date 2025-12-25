import mongoose, { Connection } from 'mongoose';

const connectDB = async (): Promise<Connection> => {
  try {
    const mongoUri = process.env.MONGODB_URI || '';
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn.connection;
  } catch (error) {
    const err = error as Error;
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
};

export default connectDB;


