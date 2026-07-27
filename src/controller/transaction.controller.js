const transactionModel = require("../models/transaction.model")
const ledgerModel = require("../models/ledger.model")
const accountModel = require("../models/account.model")
const emailService = require("../services/email.service")
const mongoose = require("mongoose")

async function createTransactionController(req, res) {
    const { fromAccountId, toAccountId, amount, idempotencyKey } = req.body;
    if (!fromAccountId || !toAccountId || !amount || !idempotencyKey) {
        return res.status(400).json({ message: 'Missing required fields', status: 400 });
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccountId,
    });

    const toUserAccount = await accountModel.findOne({
        _id: toAccountId,
    });

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "Invalid fromAccount or toAccount"
        })
    }
     const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === "COMPLETED") {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExists
            })

        }

        if (isTransactionAlreadyExists.status === "PENDING") {
            return res.status(200).json({
                message: "Transaction is still processing",
            })
        }

        if (isTransactionAlreadyExists.status === "FAILED") {
            return res.status(500).json({
                message: "Transaction processing failed, please retry"
            })
        }

        if (isTransactionAlreadyExists.status === "REVERSED") {
            return res.status(500).json({
                message: "Transaction was reversed, please retry"
            })
        }
    }
      if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({
            message: "Both fromAccount and toAccount must be ACTIVE to process transaction"
        })
    }
    const balance = await fromUserAccount.getBalance()

    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance. Current balance is ${balance}. Requested amount is ${amount}`
        })
    }

    let transaction;
    let session;
    try {
        session = await mongoose.startSession();
        session.startTransaction();

        transaction = await transactionModel.create([{
            fromAccount: fromAccountId,
            toAccount: toAccountId,
            amount,
            idempotencyKey,
            status: 'PENDING'
        }], { session });
        transaction = transaction[0];

        await ledgerModel.create([{
            account: fromAccountId,
            amount,
            transaction: transaction._id,
            type: 'DEBIT'
        }], { session });

        await ledgerModel.create([{
            account: toAccountId,
            amount,
            transaction: transaction._id,
            type: 'CREDIT'
        }], { session });

        await transactionModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: 'COMPLETED' },
            { session }
        );

        await session.commitTransaction();
        session.endSession();
    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }

            await emailService.sendTransactionFailureEmail(req.user.email, req.user.name, amount, toAccountId);

        return res.status(400).json({
            message: 'Transaction is pending due to an issue, please retry after sometime',
        });
    }
    await emailService.sendTransactionEmail(req.user.email, req.user.name, amount, toAccountId);

    return res.status(201).json({
        message: 'Transaction completed successfully',
        transaction: transaction
    });

}
async function createSystemTransactionController(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount, amount and idempotencyKey are required"
        })
    }

    let session;
    try {
        const toUserAccount = await accountModel.findOne({
            _id: toAccount,
        })

        if (!toUserAccount) {
            return res.status(400).json({
                message: "Invalid toAccount"
            })
        }

        const fromUserAccount = await accountModel.findOne({
            user: req.user._id
        })

        if (!fromUserAccount) {
            return res.status(400).json({
                message: "System user account not found"
            })
        }

        session = await mongoose.startSession()
        session.startTransaction()

        const transaction = new transactionModel({
            fromAccount: fromUserAccount._id,
            toAccount,
            amount,
            idempotencyKey,
            status: "PENDING"
        })

        await ledgerModel.create([{
            account: fromUserAccount._id,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }], { session })

        await ledgerModel.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }], { session })

        transaction.status = "COMPLETED"
        await transaction.save({ session })

        await session.commitTransaction()
        session.endSession()

        return res.status(201).json({
            message: "Initial funds transaction completed successfully",
            transaction: transaction
        })
    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error('System transaction error:', error);
        return res.status(500).json({
            message: "System transaction failed, please retry",
            status: 500
        })
    }
}

module.exports = {
    createTransactionController,
    createSystemTransactionController
}
