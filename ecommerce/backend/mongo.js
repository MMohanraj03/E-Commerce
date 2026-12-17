const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const client = uri ? new MongoClient(uri) : null;

async function connectToMongoDB() {
  if (!client) {
    console.log('MONGODB_URI not set; skipping MongoDB connection.');
    return null;
  }
  try {
    await client.connect();
    console.log('You successfully connected to MongoDB!');
    return client;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    return null;
  }
}

async function disconnectFromMongoDB() {
  if (client) await client.close();
}

module.exports = { connectToMongoDB, disconnectFromMongoDB, client };
