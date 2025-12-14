const router = require('express').Router();
const AdminController = require("../controllers/adminController");
const authMiddleware = require('./authMiddleware');


router.post('/admin/register', AdminController.registerAdmin);
router.post('/admin/login', AdminController.loginAdmin);
router.post('/admin/logout', authMiddleware, AdminController.logoutAdmin);
router.post('/admin/forgot-password', AdminController.forgotPassword);
router.post('/admin/reset-password', AdminController.passwordReset);
router.post('/admin/validate-reset-code', AdminController.validateResetCode);
