const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true 
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true 
    },
    status: {
        type: String,
        enum: ['PENDING', 'COMPLETED', 'FAILED', 'REVERSED'],
        default: 'PENDING'
    },
    amount: {
        type: Number,
        required: true, 
        min: [0, 'Amount must be a positive number']
    },
    idempotencyKey: {
        type: String,
        required: true,
        unique: true 
    }
}, { timestamps: true });

const transactionModel = mongoose.model('Transaction', transactionSchema);
module.exports = transactionModel;
