const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Drop the old unique index that prevents multiple accounts per user
        try {
            await mongoose.connection.collection('accounts').dropIndex('user_1_status_1');
            console.log('Dropped old unique index user_1_status_1');
        } catch (indexErr) {
            // Index might not exist, that's fine
            if (indexErr.codeName !== 'IndexNotFound') {
                console.log('Index drop skipped:', indexErr.message);
            }
        }
    } catch (err) {
        console.error('Error connecting to MongoDB:', err);
        // Don't call process.exit() in serverless — it kills the entire function
    }
}

module.exports = connectDB;