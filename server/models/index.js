const { Sequelize, DataTypes } = require("sequelize");
const config = require("../config/config.json");

const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

const databaseUrl = process.env.DATABASE_URL;

const sequelizeOptions = {
    dialect: "postgres",
    logging: false
};

if (databaseUrl) {
    sequelizeOptions.dialectOptions = {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    };
}

const sequelize = databaseUrl
    ? new Sequelize(databaseUrl, sequelizeOptions)
    : new Sequelize(
        process.env.DB_NAME || dbConfig.database,
        process.env.DB_USER || dbConfig.username,
        process.env.DB_PASSWORD || dbConfig.password,
        {
            ...sequelizeOptions,
            host: process.env.DB_HOST || dbConfig.host,
            port: Number(process.env.DB_PORT || dbConfig.port)
        }
    );

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

db.Medication = require("./medication")(sequelize, DataTypes);
db.User = require("./user")(sequelize, DataTypes);
db.MedicationIntake = require("./medicationIntake")(
    sequelize,
    DataTypes
);

db.User.hasMany(db.Medication, {
    foreignKey: "userId",
    as: "medications"
});

db.Medication.belongsTo(db.User, {
    foreignKey: "userId",
    as: "user"
});

db.Medication.hasMany(db.MedicationIntake, {
    foreignKey: "medicationId",
    as: "intakes",
    onDelete: "CASCADE"
});

db.MedicationIntake.belongsTo(db.Medication, {
    foreignKey: "medicationId",
    as: "medication"
});

db.User.hasMany(db.MedicationIntake, {
    foreignKey: "userId",
    as: "medicationIntakes",
    onDelete: "CASCADE"
});

db.MedicationIntake.belongsTo(db.User, {
    foreignKey: "userId",
    as: "user"
});

module.exports = db;