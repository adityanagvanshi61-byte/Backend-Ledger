const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

const emailService = require('../services/email.service');
const tokenBlackListModel = require('../models/blacklist.model');

async function userRegisterController(req, res) {
    try {
        const { email, name, password } = req.body;

        const isEmailExist = await userModel.findOne({ email });
        if (isEmailExist) {
            return res.status(422).json({ message: 'Email already exists', status: 422 });
        }

        const newUser = await userModel.create({ email, name, password });
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });

        res.status(201).json({ message: 'User registered successfully', status: 201, token });

        // Send welcome email after responding (non-blocking)
        emailService.sendRegistrationEmail(newUser.email, newUser.name).catch(err => {
            console.error('Failed to send registration email:', err);
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
}


async function userLoginController(req, res) {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email: email }).select('+password');
        if (!user) {
            return res.status(404).json({ message: "User not found", status: 404 });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials", status: 401 });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });
        res.status(201).json({ message: "Login successful", status: 201, token: token });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
}

async function userLogoutController(req, res) {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

        if (!token) {
            return res.status(200).json({
                message: "User logged out successfully",
                status: 200
            })
        }

        await tokenBlackListModel.create({
            token: token
        })

        res.clearCookie("token")

        res.status(200).json({
            message: "User logged out successfully",
            status: 200
        })
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
}
module.exports = {
    register: userRegisterController,
    login: userLoginController,
    logout: userLogoutController
};