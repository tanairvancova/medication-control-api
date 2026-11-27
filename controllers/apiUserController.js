const userStorage = require('../data/users');

const getUsers = (req, res) => {
    res.status(200).json(userStorage.users);
};

const getUserById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Некорректный ID пользователя'
        });
    }

    const user = userStorage.users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: 'Пользователь не найден'
        });
    }

    res.status(200).json(user);
};

const createUser = (req, res) => {
    const { name, email, role } = req.body;

    if (!name || !email || !role) {
        return res.status(400).json({
            message: 'Поля name, email и role обязательны'
        });
    }

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof role !== 'string'
    ) {
        return res.status(400).json({
            message: 'Все поля должны быть строками'
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            message: 'Некорректный формат email'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (userStorage.users.some(user => user.email === normalizedEmail)) {
        return res.status(409).json({
            message: 'Пользователь с таким email уже существует'
        });
    }

    const user = {
        id: userStorage.getNextUserId(),
        name: name.trim(),
        email: normalizedEmail,
        role: role.trim()
    };

    if (!user.name || !user.role) {
        return res.status(400).json({
            message: 'Имя и роль не могут быть пустыми'
        });
    }

    userStorage.users.push(user);

    res.status(201).json(user);
};

const updateUser = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Некорректный ID пользователя'
        });
    }

    const user = userStorage.users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: 'Пользователь не найден'
        });
    }

    const { name, email, role } = req.body;

    if (!name || !email || !role) {
        return res.status(400).json({
            message: 'Для полного обновления обязательны поля name, email и role'
        });
    }

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof role !== 'string'
    ) {
        return res.status(400).json({
            message: 'Все поля должны быть строками'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({
            message: 'Некорректный формат email'
        });
    }

    if (!name.trim() || !role.trim()) {
        return res.status(400).json({
            message: 'Имя и роль не могут быть пустыми'
        });
    }

    const emailExists = userStorage.users.some(
        item => item.email === normalizedEmail && item.id !== id
    );

    if (emailExists) {
        return res.status(409).json({
            message: 'Пользователь с таким email уже существует'
        });
    }

    user.name = name.trim();
    user.email = normalizedEmail;
    user.role = role.trim();

    res.status(200).json(user);
};

const patchUser = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Некорректный ID пользователя'
        });
    }

    const user = userStorage.users.find(user => user.id === id);

    if (!user) {
        return res.status(404).json({
            message: 'Пользователь не найден'
        });
    }

    const { name, email, role } = req.body;
    const allowedFields = ['name', 'email', 'role'];
    const fields = Object.keys(req.body);

    if (fields.length === 0 || fields.some(field => !allowedFields.includes(field))) {
        return res.status(400).json({
            message: 'Укажите хотя бы одно допустимое поле: name, email или role'
        });
    }

    if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: 'Имя должно быть непустой строкой'
            });
        }
    }

    if (email !== undefined) {
        if (
            typeof email !== 'string' ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: 'Некорректный формат email'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailExists = userStorage.users.some(
            item => item.email === normalizedEmail && item.id !== id
        );

        if (emailExists) {
            return res.status(409).json({
                message: 'Пользователь с таким email уже существует'
            });
        }

        user.email = normalizedEmail;
    }

    if (role !== undefined) {
        if (typeof role !== 'string' || !role.trim()) {
            return res.status(400).json({
                message: 'Роль должна быть непустой строкой'
            });
        }
    }

    if (name !== undefined) {
        user.name = name.trim();
    }

    if (role !== undefined) {
        user.role = role.trim();
    }

    res.status(200).json(user);
};

const deleteUser = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'Некорректный ID пользователя'
        });
    }

    const index = userStorage.users.findIndex(user => user.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: 'Пользователь не найден'
        });
    }

    userStorage.users.splice(index, 1);

    res.status(204).send();
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    patchUser,
    deleteUser
};