const accountModel = require('../models/account.model');

async function createAccountController(req, res) {
    const userId = req.user._id;

    const account= await accountModel.create({
        user: userId
    });

    res.status(201).json({ message: "Account created successfully", status: 201, account: account });
}

async function getUserAccountsController(req, res) {
    const userId = req.user._id;

    const accounts = await accountModel.find({ user: userId });

    res.status(200).json({ message: "Accounts retrieved successfully", status: 200, accounts: accounts });
}

async function getAccountBalanceController(req, res) {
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
}


module.exports = {
    createAccountController,
    getUserAccountsController,
    getAccountBalanceController
}