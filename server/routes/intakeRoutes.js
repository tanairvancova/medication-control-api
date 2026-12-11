const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth');

const {
    getIntakesByDate,
    updateIntake
} = require('../controllers/intakeController');

// Все маршруты требуют авторизации
router.use(authMiddleware);

// Получить отметки за дату
router.get('/', getIntakesByDate);

// Установить или снять отметку
router.put('/:medicationId', updateIntake);

module.exports = router;