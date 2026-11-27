const { Medication } = require("../models");
const { Op } = require("sequelize");

const getAllMedications = async (req, res) => {
    try {
        const search = req.query.search || "";

        const where = {};

        if (search) {
            where.name = {
                [Op.iLike]: `%${search}%`
            };
        }

        const medications = await Medication.findAll({
            where
        });

        res.json(medications);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Failed to get medications"
        });
    }
};

const getMedicationById = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findByPk(id);

        if (!medication) {
            return res.status(404).json({
                error: "Medication not found"
            });
        }

        res.json(medication);
    } catch (error) {
        res.status(500).json({
            error: "Failed to get medication"
        });
    }
};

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

        if (!name || !dosage || !frequency || !time || !startDate || !endDate) {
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
            description
        });

        const io = req.app.get("io");

        if (io) {
            io.to("medication-updates").emit("medication changed", {
                action: "created",
                medication: {
                    id: medication.id,
                    name: medication.name
                }
            });
        }

        res.status(201).json(medication);
    } catch (error) {
        res.status(500).json({
            error: "Failed to create medication"
        });
    }
};

const updateMedication = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findByPk(id);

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

        if (!name || !dosage || !frequency || !time || !startDate || !endDate) {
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
            io.to("medication-updates").emit("medication changed", {
                action: "updated",
                medication: {
                    id: medication.id,
                    name: medication.name
                }
            });
        }

        res.json(medication);
    } catch (error) {
        res.status(500).json({
            error: "Failed to update medication"
        });
    }
};

const deleteMedication = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const medication = await Medication.findByPk(id);

        if (!medication) {
            return res.status(404).json({
                error: "Medication not found"
            });
        }

        await medication.destroy();

        const io = req.app.get("io");

        if (io) {
            io.to("medication-updates").emit("medication changed", {
                action: "deleted",
                medication: {
                    id: medication.id,
                    name: medication.name
                }
            });
        }

        res.json({
            message: "Medication deleted successfully",
            medication
        });
    } catch (error) {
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