const accountModel = require('../models/account.model');
const ledgerModel = require('../models/ledger.model');
const transactionModel = require('../models/transaction.model');
const mongoose = require('mongoose');

async function createAccountController(req, res) {
    let session;
    try {
        const userId = req.user._id;

        session = await mongoose.startSession();
        session.startTransaction();

        const accounts = await accountModel.create([{
            user: userId
        }], { session });
        const account = accounts[0];

        // Create an initial deposit transaction
        const transactions = await transactionModel.create([{
            fromAccount: account._id,
            toAccount: account._id,
            amount: 1000,
            idempotencyKey: `INITIAL_DEPOSIT_${account._id}`,
            status: 'COMPLETED'
        }], { session });

        // Add ₹1000 initial balance as a CREDIT ledger entry
        await ledgerModel.create([{
            account: account._id,
            amount: 1000,
            transaction: transactions[0]._id,
            type: 'CREDIT'
        }], { session });

        await session.commitTransaction();
        session.endSession();

        res.status(201).json({ message: "Account created with ₹1,000 initial balance", status: 201, account: account });
    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error('Create account error:', error);
        res.status(500).json({ message: error.message || 'Internal server error', status: 500 });
    }
}

async function getUserAccountsController(req, res) {
    try {
        const userId = req.user._id;

        const accounts = await accountModel.find({ user: userId });

        // Compute balance for each account from the ledger
        const accountsWithBalance = await Promise.all(
            accounts.map(async (account) => {
                const balance = await account.getBalance();
                return {
                    _id: account._id,
                    user: account.user,
                    status: account.status,
                    currency: account.currency,
                    balance: balance,
                    createdAt: account.createdAt,
                    updatedAt: account.updatedAt
                };
            })
        );

        res.status(200).json({ message: "Accounts retrieved successfully", status: 200, accounts: accountsWithBalance });
    } catch (error) {
        console.error('Get accounts error:', error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
}

async function getAccountBalanceController(req, res) {
    try {
        const { accountId } = req.params;

        const account = await accountModel.findOne({
            _id: accountId,
            user: req.user._id
        })

        if (!account) {
            return res.status(404).json({
                message: "Account not found"
            })
        }

        const balance = await account.getBalance();

        res.status(200).json({
            accountId: account._id,
            balance: balance
        })
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
}


module.exports = {
    createAccountController,
    getUserAccountsController,
    getAccountBalanceController
}