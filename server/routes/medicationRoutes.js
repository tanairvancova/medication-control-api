const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/auth");

const {
    getAllMedications,
    getMedicationById,
    createMedication,
    updateMedication,
    deleteMedication
} = require("../controllers/medicationController");

// Все маршруты лекарств требуют JWT
router.use(authMiddleware);

router.get("/", getAllMedications);
router.get("/:id", getMedicationById);

router.post("/", createMedication);

router.put("/:id", updateMedication);

router.delete("/:id", deleteMedication);

module.exports = router;