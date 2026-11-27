const express = require("express");

const router = express.Router();

const {
    getAllMedications,
    getMedicationById,
    createMedication,
    updateMedication,
    patchMedication,
    deleteMedication
} = require("../controllers/apiMedicationController");

router.get("/", getAllMedications);
router.get("/:id", getMedicationById);

router.post("/", createMedication);
router.put("/:id", updateMedication);
router.patch("/:id", patchMedication);
router.delete("/:id", deleteMedication);

module.exports = router;