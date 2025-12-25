import dotenv from 'dotenv';
import connectDB from '../config/database';
import { initializeDatabase } from '../seeds/initializeDatabase';

// Load environment variables
dotenv.config();

const runSeeding = async () => {
  try {
    console.log('🔄 Connecting to database...');
    await connectDB();
    
    console.log('🌱 Starting database seeding...\n');
    await initializeDatabase();
    
    console.log('\n✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

runSeeding();
