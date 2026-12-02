'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('Users', 'name', {
            type: Sequelize.STRING(50),
            allowNull: true
        });
    },

    async down(queryInterface) {
        await queryInterface.removeColumn('Users', 'name');
    }
};