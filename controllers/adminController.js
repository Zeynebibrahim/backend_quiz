const AdminService = require("../services/adminService");
const AdminModel = require("../models/adminModel");
const crypto = require("crypto");
exports.registerAdmin = async(req,res,next)=>{
    try{
        const {name,email,password,confirmPassword} = req.body;

        await AdminService.registerAdmin(name,email,password,confirmPassword);
        res.json({status:true,success:"Admin Registered Successfully"});
    }catch(error){
        next(error);
    }
};
exports.loginAdmin = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const response = await AdminService.loginAdmin(email, password);
        res.json({ status: true, result: response });
    } catch (error) {
        res.status(401).json({ success: false, error: error.message });
    }
    
};
exports.logoutAdmin =async(req,res,next)=>{
    try{
        const authHeader = req.header('Authorizarion');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, error: 'Authorization header missing or malformed' });
        }
     const token = authHeader.split(' ')[1].trim(); 


        const result = await AdminService.logoutAdmin(token);
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
    
};


exports.validateResetCode = async (req, res) => {
    try {
        const { email, resetCode } = req.body;

        //valider l'existance mta3 l mail w resetCode
        if (!email || !resetCode) {
            return res.status(400).json({ success: false, message: 'Email and reset code are required' });
        }
        const admin = await AdminModel.findOne({ email });

        //admin exist ou non ( with mail ) 
        if (!admin) {
            return res.status(404).json({ success: false, message: 'Admin not found' });
        }
        if (admin.resetCode !== resetCode) {
            return res.status(400).json({ success: false, message: 'Invalid reset code' });
        }

        // Check if the reset code has expired
        if (admin.resetCodeExpiration < Date.now()) {
            return res.status(400).json({ success: false, message: 'Reset code has expired' });
        }

        // If reset code is valid
        return res.status(200).json({ success: true, message: 'Valid reset code' });
    } catch (error) {
        res.status(500).json(
            { success: false, error: error.message });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const admin = await AdminModel.findOne({ email: req.body.email });
        if (!admin) {
            return res.status(404).json({ success: false, message: "User with this email not found" });
        }

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString(); // Random 6-digit code
        admin.resetCode  = resetCode;
        admin.resetCodeExpiration = Date.now() + 10 * 60 * 1000; // 10 min expiration

        await admin.save({ validateBeforeSave: false });

                const transporter = nodemailer.createTransport({
                    host: "ssl0.ovh.net",  
                    port:587,
                    secure: false, 
                    auth: {
                        user: "zeynebibrahim65@gmail.com", 
                        pass: process.env.EMAIL_PASSWORD, 
                    },
                });
        
                const mailOptions = {
                    from: "zeynebibrahim65@gmail.com",
                    to: admin.email,
                    subject: "Password Reset Request",
                    html: `
                      <!DOCTYPE html>
                      <html lang="en">
                      <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Password Reset Request</title>
                        <style>
                          body {
                            font-family: Arial, sans-serif;
                            background-color: #f4f4f4;
                            margin: 0;
                            padding: 0;
                          }
                          .email-container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            padding: 20px;
                            border-radius: 8px;
                            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                          }
                          .logo {
                            text-align: center;
                            margin-bottom: 20px;
                          }
                          .logo img {
                            width: 150px;
                            height: auto;
                          }
                          .title {
                            font-size: 24px;
                            font-weight: bold;
                            color: #212121;
                            text-align: center;
                            margin-bottom: 20px;
                          }
                          .message {
                            font-size: 16px;
                            color: #333333;
                            text-align: center;
                            margin-bottom: 20px;
                          }
                          .reset-code {
                            font-size: 32px;
                            font-weight: bold;
                            color: #CE6C46; /* Primary accent color */
                            text-align: center;
                            margin-bottom: 30px;
                            padding: 15px;
                            background-color: #f9f9f9;
                            border: 2px dashed #CE6C46;
                            border-radius: 8px;
                          }
                          .footer {
                            font-size: 14px;
                            color: #666666;
                            text-align: center;
                            margin-top: 20px;
                          }
                        </style>
                      </head>
                      <body>
                        <div class="email-container">
                          <div class="title">Password Reset Request</div>
                          <div class="message">
                            You requested a password reset for your Testiny  account. Please use the following reset code:
                          </div>
                          <div class="reset-code">${resetCode}</div>
                          <div class="footer">
                            This code will expire in 10 minutes. If you did not request this, please ignore this email.
                          </div>
                        </div>
                      </body>
                      </html>
                    `,
                  };
        
                await transporter.sendMail(mailOptions);
        
                res.json({
                    success: true,
                    message: "Reset code sent to your email.",
                    resetCode: resetCode,
                });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        };

exports.passwordReset = async (req, res) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match' });
        }

        const admin = await AdminModel.findOne({
            email
        });


        if (!admin) {
            return res.status(400).json({ success: false, message: 'Invalid or expired code' });
        }

        
        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(newPassword, salt);

        admin.resetCode = undefined;
        admin.resetCodeExpiration = undefined;

        await admin.save();

        res.json({
            success: true,
            message: 'Password reset successful',
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
