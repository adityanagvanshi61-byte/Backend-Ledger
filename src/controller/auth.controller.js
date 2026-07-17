const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');

const emailService = require('../services/email.service');
const tokenBlackListModel = require('../models/blacklist.model');

async function userRegisterController(req, res) {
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
}


async function userLoginController(req, res) {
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
    res.cookie("token", token);
    res.status(201).json({ message: "Login successful", status: 201, token: token });

    await emailService.sendRegistrationEmail(user.email, user.name);
}

async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }



    await tokenBlackListModel.create({
        token: token
    })

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })

}
module.exports = {
    register: userRegisterController,
    login: userLoginController,
    logout:userLogoutController
};