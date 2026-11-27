const medications = [
    {
        id: 1,
        name: "Парацетамол",
        dosage: "500 мг",
        frequency: "2 раза в день",
        time: "09:00",
        startDate: "2026-11-27",
        endDate: "2026-12-03",
        description: "После еды"
    },
    {
        id: 2,
        name: "Ибупрофен",
        dosage: "200 мг",
        frequency: "1 раз в день",
        time: "14:00",
        startDate: "2026-11-27",
        endDate: "2026-12-01",
        description: "При необходимости"
    },
    {
        id: 3,
        name: "Витамин D",
        dosage: "1 таблетка",
        frequency: "1 раз в день",
        time: "20:00",
        startDate: "2026-11-27",
        endDate: "2026-12-27",
        description: "После еды"
    }
];

const schedules = [
    {
        id: 1,
        medicationId: 1,
        time: "09:00",
        days: "Ежедневно",
        startDate: "2026-11-27",
        endDate: "2026-12-03",
        reminder: true
    },
    {
        id: 2,
        medicationId: 2,
        time: "14:00",
        days: "Ежедневно",
        startDate: "2026-11-27",
        endDate: "2026-12-01",
        reminder: true
    },
    {
        id: 3,
        medicationId: 3,
        time: "20:00",
        days: "Ежедневно",
        startDate: "2026-11-27",
        endDate: "2026-12-27",
        reminder: false
    }
];

module.exports = { medications, schedules };