const { Medication } = require("../models");
const { Op } = require("sequelize");

// Получение лекарств текущего пользователя
const getAllMedications = async (req, res) => {
    try {
        const search = req.query.search || "";

        const where = {
            userId: req.user.id
        };

        if (search) {
            where.name = {
                [Op.iLike]: `%${search}%`
            };
        }

        const medications = await Medication.findAll({
            where,
            order: [['id', 'DESC']]
        });

        res.json(medications);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to get medications"
        });
    }
};

// Получение конкретного лекарства
const getMedicationById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!medication) {
            return res.status(404).json({
                error: "Medication not found"
            });
        }

        res.json(medication);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to get medication"
        });
    }
};

// Создание лекарства
const createMedication = async (req, res) => {
    try {
        const {
            name,
            dosage,
            frequency,
            time,
            startDate,
            endDate,
            description
        } = req.body;

        if (
            !name ||
            !dosage ||
            !frequency ||
            !time ||
            !startDate ||
            !endDate
        ) {
            return res.status(400).json({
                error: "All medication fields are required"
            });
        }

        const medication = await Medication.create({
            name,
            dosage,
            frequency,
            time,
            startDate,
            endDate,
            description,
            userId: req.user.id
        });

        const io = req.app.get("io");

        if (io) {
            io.to(`medication-updates-${req.user.id}`).emit(
                "medication changed",
                {
                    action: "created",
                    medication: {
                        id: medication.id,
                        name: medication.name
                    }
                }
            );
        }

        res.status(201).json(medication);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to create medication"
        });
    }
};

// Редактирование лекарства
const updateMedication = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!medication) {
            return res.status(404).json({
                error: "Medication not found"
            });
        }

        const {
            name,
            dosage,
            frequency,
            time,
            startDate,
            endDate,
            description
        } = req.body;

        if (
            !name ||
            !dosage ||
            !frequency ||
            !time ||
            !startDate ||
            !endDate
        ) {
            return res.status(400).json({
                error: "All medication fields are required"
            });
        }

        await medication.update({
            name,
            dosage,
            frequency,
            time,
            startDate,
            endDate,
            description
        });

        const io = req.app.get("io");

        if (io) {
            io.to(`medication-updates-${req.user.id}`).emit(
                "medication changed",
                {
                    action: "updated",
                    medication: {
                        id: medication.id,
                        name: medication.name
                    }
                }
            );
        }

        res.json(medication);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to update medication"
        });
    }
};

// Удаление лекарства
const deleteMedication = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!medication) {
            return res.status(404).json({
                error: "Medication not found"
            });
        }

        const deletedMedication = {
            id: medication.id,
            name: medication.name
        };

        await medication.destroy();

        const io = req.app.get("io");

        if (io) {
            io.to(`medication-updates-${req.user.id}`).emit(
                "medication changed",
                {
                    action: "deleted",
                    medication: deletedMedication
                }
            );
        }

        res.json({
            message: "Medication deleted successfully",
            medication: deletedMedication
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to delete medication"
        });
    }
};

module.exports = {
    getAllMedications,
    getMedicationById,
    createMedication,
    updateMedication,
    deleteMedication
};