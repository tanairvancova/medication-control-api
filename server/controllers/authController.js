const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const { User } = require("../models");


const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const normalizedName = typeof name === "string"
            ? name.trim()
            : "";

        const normalizedEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";
      
        if (!normalizedName || !normalizedEmail || !password) {
            return res.status(400).json({
                error: "Имя, email и пароль обязательны"
            });
        }

        if (normalizedName.length > 50) {
            return res.status(400).json({
                error: "Имя не должно превышать 50 символов"
            });
        }

        if (
            password.length < 8 ||
            !/[A-Z]/.test(password) ||
            !/[a-z]/.test(password) ||
            !/[0-9]/.test(password) ||
            !/[!@#$%^&*(),.?":{}|<>]/.test(password)
        ) {
            return res.status(400).json({
                error: "Пароль должен содержать минимум 8 символов, заглавную и строчную букву, цифру и специальный символ"
            });
        }
    
        const existingUser = await User.findOne({
            where: {
                email: normalizedEmail
            }
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Пользователь с таким email уже существует"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            passwordHash
        });

        return res.status(201).json({
            message: "Пользователь успешно зарегистрирован",
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Ошибка сервера"
        });
    }
};


const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email и пароль обязательны"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            where: {
                email: normalizedEmail
            }
        });

        if (!user) {
            return res.status(401).json({
                error: "Неверный email или пароль"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Неверный email или пароль"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h"
            }
        );

        return res.json({
            message: "Авторизация успешна",
            token
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Ошибка сервера"
        });
    }
};


module.exports = {
    register,
    login
};