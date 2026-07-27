const express = require('express');
const path = require('path');
const cors = require('cors');

const cookieParser = require('cookie-parser');

const authRouter = require('./config/routes/auth.routes');
const accountRouter = require('./config/routes/account.routes');
const transactionRoutes = require('./config/routes/transaction.routes');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
    res.send("Ledger Service is up and running")
})

app.use('/api/auth', authRouter);
app.use('/api/account', accountRouter);
app.use('/api/transaction', transactionRoutes);

const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

module.exports = app;