const AdminModel = require('../models/adminModel');
const crypto =  require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const BlacklistModel = require('../models/blackListModel');

const JWT_SECRET = process.env.JWT_SECRET;

class AdminService{
    //register admin
    static async registerAdmin(name,email,password,confirmPassword){
        try{
            if (password !== confirmPassword){
                throw new Error('Passwords do not match');

            }
            //hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const admin = new AdminModel({
                name,
                email,
                password: hashedPassword
            });
            return await admin.save();
        }catch(error){
            throw error;
        }

    }
    //login
    static async loginAdmin(email, password) {
        try {
            // Find admin by email
            const admin = await AdminModel.findOne({ email });
            if (!admin) {
                throw new Error('Admin not found');
            }

            // Compare passwords
            const isMatch = await bcrypt.compare(password, admin.password);
            if (!isMatch) {
                throw new Error('Incorrect password');
            }

            if (!JWT_SECRET) throw new Error('JWT secret is not configured');

            // Generate JWT token
            const token = jwt.sign(
                { adminId: admin._id, email: admin.email },
                JWT_SECRET,
                { expiresIn: '1h' }
            );

            const adminObject = admin.toObject();
            delete adminObject.password;
            return {
                token: token,
                admin: adminObject,
            };
        } catch (error) {
            throw error;
        }
    }
    //logout 
    static async logoutAdmin(token) {
        try {
            if (!token) {
                throw new Error('Token is required for logout');
            }

            await BlacklistModel.create({ token });

            return { success: true, message: 'Logged out successfully' };
        } catch (error) {
            throw error;
        }
    }
    //forgot password 
    static async forgotPassword(email) {
        const admin = await AdminModel.findOne({ email });
        if (!admin) throw new Error('Admin not found');

        const resetCode = crypto.randomInt(100000, 999999).toString();

        admin.resetCode = resetCode;
        admin.resetCodeExpiration = Date.now() + 3600000;
        await admin.save();

        console.log(`Reset Code: ${resetCode}`);

        return resetCode;
    }
    //reset password
    static async resetPassword(email, newPassword) {
        const admin = await AdminModel.findOne({ email });

        if (!admin) throw new Error('Invalid or expired reset code');

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        admin.password = hashedPassword;
        admin.resetCode = undefined;
        admin.resetCodeExpiration = undefined;

        await admin.save();
        return 'Password reset successful';
    }
}
module.exports = AdminService;