const jwt = require("jsonwebtoken");
const BlacklistModel = require("../models/blackListModel");

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables.");
}
const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.header("Authorization");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Access denied. No token provided." });
        }

        const token = authHeader.split(" ")[1];
        // Check if token is blacklisted (logged out)
        const blacklisted = await BlacklistModel.findOne({ token });
        if (blacklisted) {
            return res.status(401).json({ message: "Invalid token. Please log in again." });
        }

        // Verify the token
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; 
        next(); 

    } catch (error) {
        res.status(403).json({ message: "Invalid or expired token." , error: error });
    }
};
module.exports = authMiddleware;
