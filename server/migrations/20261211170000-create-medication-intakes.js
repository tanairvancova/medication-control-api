'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('MedicationIntakes', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
                allowNull: false
            },

            medicationId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Medications',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },

            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onUpdate: 'CASCADE',
                onDelete: 'CASCADE'
            },

            date: {
                type: Sequelize.DATEONLY,
                allowNull: false
            },

            taken: {
                type: Sequelize.BOOLEAN,
                allowNull: false,
                defaultValue: false
            },

            takenAt: {
                type: Sequelize.DATE,
                allowNull: true
            },

            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },

            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        await queryInterface.addIndex(
            'MedicationIntakes',
            ['medicationId', 'userId', 'date'],
            {
                unique: true,
                name: 'medication_intakes_unique_day'
            }
        );

        await queryInterface.addIndex(
            'MedicationIntakes',
            ['userId', 'date'],
            {
                name: 'medication_intakes_user_date_idx'
            }
        );
    },

    async down(queryInterface) {
        await queryInterface.dropTable('MedicationIntakes');
    }
};