const { Medication, MedicationIntake } = require('../models');

// Получение отметок текущего пользователя за указанную дату
const getIntakesByDate = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: 'Укажите дату в формате YYYY-MM-DD'
            });
        }

        const intakes = await MedicationIntake.findAll({
            where: {
                userId: req.user.id,
                date
            },
            attributes: [
                'id',
                'medicationId',
                'date',
                'taken',
                'takenAt'
            ]
        });

        return res.json(intakes);
    } catch (error) {
        console.error('Ошибка получения отметок:', error);

        return res.status(500).json({
            message: 'Не удалось получить отметки о приёме'
        });
    }
};

// Установка или снятие отметки о приёме
const updateIntake = async (req, res) => {
    try {
        const medicationId = Number(req.params.medicationId);
        const { date, taken } = req.body;

        if (!Number.isInteger(medicationId) || medicationId <= 0) {
            return res.status(400).json({
                message: 'Некорректный идентификатор лекарства'
            });
        }

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                message: 'Укажите дату в формате YYYY-MM-DD'
            });
        }

        if (typeof taken !== 'boolean') {
            return res.status(400).json({
                message: 'Статус taken должен иметь значение true или false'
            });
        }

        // Проверяем, что лекарство принадлежит текущему пользователю
        const medication = await Medication.findOne({
            where: {
                id: medicationId,
                userId: req.user.id
            }
        });

        if (!medication) {
            return res.status(404).json({
                message: 'Лекарство не найдено'
            });
        }

        // Проверяем, что дата входит в период приёма лекарства
        if (
            date < medication.startDate ||
            date > medication.endDate
        ) {
            return res.status(400).json({
                message: 'На выбранную дату приём лекарства не предусмотрен'
            });
        }

        const [intake] = await MedicationIntake.findOrCreate({
            where: {
                medicationId,
                userId: req.user.id,
                date
            },
            defaults: {
                medicationId,
                userId: req.user.id,
                date,
                taken: false
            }
        });

        await intake.update({
            taken,
            takenAt: taken ? new Date() : null
        });

        const io = req.app.get('io');

        if (io) {
            io.to(`medication-updates-${req.user.id}`).emit(
                'intake changed',
                {
                    medicationId,
                    date,
                    taken
                }
            );
        }

        return res.json({
            id: intake.id,
            medicationId: intake.medicationId,
            date: intake.date,
            taken: intake.taken,
            takenAt: intake.takenAt
        });
    } catch (error) {
        console.error('Ошибка обновления отметки:', error);

        return res.status(500).json({
            message: 'Не удалось сохранить отметку о приёме'
        });
    }
};

module.exports = {
    getIntakesByDate,
    updateIntake
};