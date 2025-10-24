import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Event from './models/Event.js';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_management_system';

async function run() {
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  try {
    const adminEmail = 'admin@example.com';
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({ name: 'Admin', email: adminEmail, password: 'Admin@123', role: 'admin' });
      console.log('Admin user created:', adminEmail, '(password: Admin@123)');
    } else {
      console.log('Admin user exists:', adminEmail);
    }

    // Clear sample events created by this admin
    await Event.deleteMany({ createdBy: admin._id });

    const now = new Date();
    const sampleEvents = [
      {
        title: 'Node.js Workshop',
        description: 'Hands-on workshop covering Node.js fundamentals and best practices.',
        location: 'Online',
        date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        capacity: 50,
        price: 49.99,
        createdBy: admin._id
      },
      {
        title: 'MongoDB for Beginners',
        description: 'Learn MongoDB schema design, queries, and Mongoose ODM.',
        location: 'Tech Hub, NY',
        date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
        capacity: 80,
        price: 29.99,
        createdBy: admin._id
      },
      {
        title: 'Fullstack Bootcamp Demo Day',
        description: 'Showcase of projects and networking with peers and mentors.',
        location: 'Campus Auditorium',
        date: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000),
        capacity: 120,
        price: 0,
        createdBy: admin._id
      }
    ];

    await Event.insertMany(sampleEvents);
    console.log('Sample events inserted:', sampleEvents.length);
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected');
  }
}

run();





