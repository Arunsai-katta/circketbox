/**
 * Full seed script — inserts:
 *   1. Two turfs
 *   2. A test user (arun@test.com / Arun Kumar / 9999999999)
 *   3. A pre-seeded OTP "123456" valid for 30 minutes (so you can log in instantly)
 *
 * Run: node scripts/seed-all.mjs
 *
 * LOGIN: go to http://localhost:3000/auth/login
 *   → Email: arun@test.com  → "Send OTP"
 *   → OTP: 123456
 */
import { MongoClient } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017/vsy_box_cricket_db';

const turfs = [
    {
        name: 'Turf 1 – Main Arena',
        description:
            'Premium box cricket turf with flood-lights, synthetic grass, and spectator seating. Perfect for competitive matches and tournaments.',
        image: '/turf1.jpg',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
    {
        name: 'Turf 2 – Side Pitch',
        description:
            'Compact box cricket turf ideal for small teams and practice sessions. Equipped with nets and bright LED lighting for evening games.',
        image: '/turf2.jpg',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];

const testUser = {
    email: 'arun@test.com',
    name: 'Arun Kumar',
    mobile: '9999999999',
    isVerified: true,
    isAdmin: false,
    bookingCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
};

async function seed() {
    const client = new MongoClient(MONGODB_URI);
    try {
        await client.connect();
        console.log('✅ Connected to MongoDB:', MONGODB_URI);
        const db = client.db('vsy_box_cricket_db');

        // ── Turfs ──────────────────────────────────────────────────────────
        const turfCol = db.collection('turfs');
        await turfCol.deleteMany({});
        const turfResult = await turfCol.insertMany(turfs);
        console.log(`\n🏏 Turfs inserted: ${turfResult.insertedCount}`);
        turfs.forEach((t, i) =>
            console.log(`   [${i + 1}] ${t.name}  →  _id: ${turfResult.insertedIds[i]}`)
        );

        // ── Test user ──────────────────────────────────────────────────────
        const userCol = db.collection('users');
        await userCol.deleteOne({ email: testUser.email });
        const userResult = await userCol.insertOne(testUser);
        console.log(`\n👤 Test user inserted:`);
        console.log(`   Email : ${testUser.email}`);
        console.log(`   Name  : ${testUser.name}`);
        console.log(`   Mobile: ${testUser.mobile}`);
        console.log(`   _id   : ${userResult.insertedId}`);

        // ── Pre-seeded OTP ─────────────────────────────────────────────────
        const otpCol = db.collection('otps');
        await otpCol.deleteOne({ email: testUser.email });
        await otpCol.insertOne({
            email: testUser.email,
            otp: '123456',
            expiresAt: new Date(Date.now() + 30 * 60 * 1000), // valid for 30 min
            createdAt: new Date(),
        });
        console.log(`\n🔑 Pre-seeded OTP: 123456  (valid for 30 minutes)`);

        console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Seeding complete!

HOW TO LOGIN:
  1. Go to http://localhost:3000/auth/login
  2. Enter email: arun@test.com
  3. Click "Send OTP"  (it will send an email AND the OTP 123456 is pre-set)
  4. Enter OTP: 123456
  5. You're in! 🎉
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    } catch (err) {
        console.error('❌ Seed error:', err);
        process.exit(1);
    } finally {
        await client.close();
    }
}

seed();
