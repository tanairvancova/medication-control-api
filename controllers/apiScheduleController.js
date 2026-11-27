const { medications, schedules } = require("../data/storage");

const requiredFields = [
    "medicationId",
    "time",
    "days",
    "startDate",
    "endDate",
    "reminder"
];

const validateSchedule = (data) => {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Request body must be an object";
    }

    for (const field of requiredFields) {
        if (data[field] === undefined || data[field] === null) {
            return `Field '${field}' is required`;
        }
    }

    if (!Number.isInteger(data.medicationId) ||
        !medications.some((item) => item.id === data.medicationId)) {
        return "Invalid medication ID";
    }

    for (const field of ["time", "days", "startDate", "endDate"]) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
            return `Field '${field}' must be a non-empty string`;
        }
    }

    if (typeof data.reminder !== "boolean") {
        return "Field 'reminder' must be a boolean";
    }

    return null;
};

const getAllSchedules = (req, res) => {
    let result = [...schedules];

    if (req.query.medicationId) {
        const medicationId = Number(req.query.medicationId);

        if (!Number.isInteger(medicationId) || medicationId <= 0) {
            return res.status(400).json({
                error: "Invalid medication ID"
            });
        }

        result = result.filter((schedule) =>
            schedule.medicationId === medicationId
        );
    }

    res.status(200).json(result);
};

const getScheduleById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid schedule ID"
        });
    }

    const schedule = schedules.find((item) => item.id === id);

    if (!schedule) {
        return res.status(404).json({
            error: "Schedule not found"
        });
    }

    res.status(200).json(schedule);
};

const createSchedule = (req, res) => {
    const data = req.body;
    const error = validateSchedule(data);

    if (error) {
        return res.status(400).json({ error });
    }

    const newSchedule = {
        id: schedules.length
            ? Math.max(...schedules.map((item) => item.id)) + 1
            : 1,
        ...Object.fromEntries(
            requiredFields.map((field) => [field, data[field]])
        )
    };

    schedules.push(newSchedule);

    res.status(201).json(newSchedule);
};

const updateSchedule = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid schedule ID"
        });
    }

    const schedule = schedules.find((item) => item.id === id);

    if (!schedule) {
        return res.status(404).json({
            error: "Schedule not found"
        });
    }

    const data = req.body;
    const error = validateSchedule(data);

    if (error) {
        return res.status(400).json({ error });
    }

    Object.assign(
        schedule,
        Object.fromEntries(
            requiredFields.map((field) => [field, data[field]])
        )
    );

    res.status(200).json(schedule);
};

const patchSchedule = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid schedule ID"
        });
    }

    const schedule = schedules.find((item) => item.id === id);

    if (!schedule) {
        return res.status(404).json({
            error: "Schedule not found"
        });
    }

    const data = req.body;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return res.status(400).json({
            error: "Request body must be an object"
        });
    }

    const fields = Object.keys(data);

    if (!fields.length ||
        fields.some((field) => !requiredFields.includes(field))) {
        return res.status(400).json({
            error: "Invalid or empty fields"
        });
    }

    if (data.medicationId !== undefined &&
        (!Number.isInteger(data.medicationId) ||
        !medications.some((item) => item.id === data.medicationId))) {
        return res.status(400).json({
            error: "Invalid medication ID"
        });
    }

    for (const field of fields) {
        if (["time", "days", "startDate", "endDate"].includes(field) &&
            (typeof data[field] !== "string" || !data[field].trim())) {
            return res.status(400).json({
                error: `Field '${field}' must be a non-empty string`
            });
        }

        if (field === "reminder" && typeof data[field] !== "boolean") {
            return res.status(400).json({
                error: "Field 'reminder' must be a boolean"
            });
        }
    }

    Object.assign(schedule, data);

    res.status(200).json(schedule);
};

const deleteSchedule = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid schedule ID"
        });
    }

    const index = schedules.findIndex((item) => item.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: "Schedule not found"
        });
    }

    schedules.splice(index, 1);

    res.status(204).send();
};

module.exports = {
    getAllSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    patchSchedule,
    deleteSchedule
};