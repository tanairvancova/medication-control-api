'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Medications', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    await queryInterface.addIndex('Medications', ['userId'], {
      name: 'medications_user_id_idx'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex(
      'Medications',
      'medications_user_id_idx'
    );

    await queryInterface.removeColumn('Medications', 'userId');
  }
};