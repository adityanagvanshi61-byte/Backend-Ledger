require('dotenv').config();

const app = require('./src/app');
const connectDB = require('./src/config/db');

// Connect to DB (runs once on cold start in Vercel)
connectDB();

// Only listen on a port when running locally (not on Vercel)
if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

// Export the Express app for Vercel's serverless runtime
module.exports = app;
