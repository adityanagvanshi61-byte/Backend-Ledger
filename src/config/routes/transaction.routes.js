const { Router } = require('express');
const authMiddleware = require('../../middleware/auth.middleware');
const transactionController = require('../../controller/transaction.controller');
const transactionRoutes = Router();


transactionRoutes.post('/',authMiddleware.authMiddleware,transactionController.createTransactionController);

transactionRoutes.post("/system/initial-funds",authMiddleware.systemAuthMiddleware,transactionController.createSystemTransactionController);



module.exports=transactionRoutes;