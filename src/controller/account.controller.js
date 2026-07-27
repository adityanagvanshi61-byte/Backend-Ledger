const accountModel = require('../models/account.model');

async function createAccountController(req, res) {
    try {
        const userId = req.user._id;

        const account = await accountModel.create({
            user: userId
        });

        res.status(201).json({ message: "Account created successfully", status: 201, account: account });
    } catch (error) {
        console.error('Create account error:', error);
        res.status(500).json({ message: error.message || 'Internal server error', status: 500 });
    }
}

async function getUserAccountsController(req, res) {
    try {
        const userId = req.user._id;

        const accounts = await accountModel.find({ user: userId });

        res.status(200).json({ message: "Accounts retrieved successfully", status: 200, accounts: accounts });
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