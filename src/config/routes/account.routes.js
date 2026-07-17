const express = require('express');
const authMiddleware = require('../../middleware/auth.middleware');
const router = express.Router();
const accountController = require('../../controller/account.controller');


router.post('/create', authMiddleware.authMiddleware, accountController.createAccountController);
router.get('/', authMiddleware.authMiddleware, accountController.getUserAccountsController);
router.get('/balance/:accountId', authMiddleware.authMiddleware, accountController.getAccountBalanceController);

module.exports = router;