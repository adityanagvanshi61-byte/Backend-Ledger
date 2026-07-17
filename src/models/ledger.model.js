const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: true,
        immutable: true
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: true,
        index: true,    
        immutable: true
    },
    type: {
        type: String,
        required: true,
        enum:{
            values: ['CREDIT', 'DEBIT'],
            message: 'Type must be either CREDIT or DEBIT'
        },
        immutable: true 
        }
    }
, { timestamps: true });

function preventModification(next) {
    // Prevent updates or deletions of existing ledger entries
    if (!this.isNew) {
        return next(new Error('Ledger entries cannot be modified or deleted'));
    }
    next();
}

// Prevent modifications on save and removal
ledgerSchema.pre('findOneAndUpdate', preventModification);
ledgerSchema.pre('updateOne', function(next) {
    next(new Error('Ledger entries cannot be modified or deleted'));
});
ledgerSchema.pre('deleteOne', preventModification);
ledgerSchema.pre('remove', preventModification);
ledgerSchema.pre('findOneAndDelete', preventModification);
ledgerSchema.pre('findOneAndRemove', preventModification);
ledgerSchema.pre('deleteMany', preventModification);
ledgerSchema.pre('remove', preventModification);
ledgerSchema.pre('updateMany', function(next) {
    next(new Error('Ledger entries cannot be modified or deleted'));
});

const ledgerModel = mongoose.model('Ledger', ledgerSchema);
module.exports = ledgerModel;
    