'use strict';

module.exports = (sequelize, DataTypes) => {
    const MedicationIntake = sequelize.define('MedicationIntake', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        medicationId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Medications',
                key: 'id'
            }
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'id'
            }
        },

        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        taken: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },

        takenAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        tableName: 'MedicationIntakes',
        indexes: [
            {
                unique: true,
                fields: ['medicationId', 'userId', 'date'],
                name: 'medication_intakes_unique_day'
            }
        ]
    });

    return MedicationIntake;
};