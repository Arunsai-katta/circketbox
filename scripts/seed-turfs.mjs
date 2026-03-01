/**
 * Seed script: inserts 2 turfs into MongoDB
 * Run: node scripts/seed-turfs.mjs
 */
import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017/vsy_box_cricket_db';

const turfs = [
    {
        name: 'Turf 1 – Main Arena',
        description: 'Premium box cricket turf with floodlights, synthetic grass, and spectator seating. Perfect for competitive matches.',
        image: '/turf1.jpg',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        name: 'Turf 2 – Side Pitch',
        description: 'Compact box cricket turf ideal for small teams and practice sessions. Equipped with nets and LED lighting.',
        image: '/turf2.jpg',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

async function seed() {
    const client = new MongoClient(MONGODB_URI);
    try {
        await client.connect();
        console.log('✅ Connected to MongoDB');

        const db = client.db('vsy_box_cricket_db');
        const collection = db.collection('turfs');

        // Clear existing turfs first
        const deleted = await collection.deleteMany({});
        console.log(`🗑  Cleared ${deleted.deletedCount} existing turf(s)`);

        // Insert fresh data
        const result = await collection.insertMany(turfs);
        console.log(`🏏 Inserted ${result.insertedCount} turf(s):`);
        turfs.forEach((t, i) => {
            console.log(`   [${i + 1}] ${t.name}  →  _id: ${result.insertedIds[i]}`);
        });

        console.log('\n✅ Seeding complete!');
    } catch (err) {
        console.error('❌ Seed error:', err);
        process.exit(1);
    } finally {
        await client.close();
    }
}

seed();
