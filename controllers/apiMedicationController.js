const { medications } = require("../data/storage");

const requiredFields = [
    "name",
    "dosage",
    "frequency",
    "time",
    "startDate",
    "endDate"
];

const getAllMedications = (req, res) => {
    let result = [...medications];

    if (req.query.search) {
        result = result.filter((medication) =>
            medication.name.toLowerCase().includes(req.query.search.toLowerCase())
        );
    }

    if (req.query.time) {
        result = result.filter((medication) =>
            medication.time === req.query.time
        );
    }

    res.status(200).json(result);
};

const getMedicationById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid medication ID"
        });
    }

    const medication = medications.find((item) => item.id === id);

    if (!medication) {
        return res.status(404).json({
            error: "Medication not found"
        });
    }

    res.status(200).json(medication);
};

const createMedication = (req, res) => {
    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return res.status(400).json({
            error: "Request body must be an object"
        });
    }

    for (const field of requiredFields) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
            return res.status(400).json({
                error: `Field '${field}' is required and must be a non-empty string`
            });
        }
    }

    const newMedication = {
        id: medications.length
            ? Math.max(...medications.map((item) => item.id)) + 1
            : 1,
        ...Object.fromEntries(
            requiredFields.map((field) => [field, data[field].trim()])
        ),
        description: typeof data.description === "string"
            ? data.description
            : ""
    };

    medications.push(newMedication);

    res.status(201).json(newMedication);
};

const updateMedication = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid medication ID"
        });
    }

    const medication = medications.find((item) => item.id === id);

    if (!medication) {
        return res.status(404).json({
            error: "Medication not found"
        });
    }

    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return res.status(400).json({
            error: "Request body must be an object"
        });
    }

    for (const field of requiredFields) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
            return res.status(400).json({
                error: `Field '${field}' is required and must be a non-empty string`
            });
        }
    }

    medication.name = data.name.trim();
    medication.dosage = data.dosage.trim();
    medication.frequency = data.frequency.trim();
    medication.time = data.time.trim();
    medication.startDate = data.startDate.trim();
    medication.endDate = data.endDate.trim();
    medication.description = typeof data.description === "string"
        ? data.description
        : "";

    res.status(200).json(medication);
};

const patchMedication = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid medication ID"
        });
    }

    const medication = medications.find((item) => item.id === id);

    if (!medication) {
        return res.status(404).json({
            error: "Medication not found"
        });
    }

    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return res.status(400).json({
            error: "Request body must be an object"
        });
    }

    const allowedFields = [...requiredFields, "description"];
    const fields = Object.keys(data);

    if (!fields.length || fields.some((field) => !allowedFields.includes(field))) {
        return res.status(400).json({
            error: "Invalid or empty fields"
        });
    }

    for (const field of fields) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
            return res.status(400).json({
                error: `Field '${field}' must be a non-empty string`
            });
        }
    }

    Object.assign(medication, data);

    res.status(200).json(medication);
};

const deleteMedication = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid medication ID"
        });
    }

    const index = medications.findIndex((item) => item.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: "Medication not found"
        });
    }

    medications.splice(index, 1);

    res.status(204).send();
};

module.exports = {
    getAllMedications,
    getMedicationById,
    createMedication,
    updateMedication,
    patchMedication,
    deleteMedication
};