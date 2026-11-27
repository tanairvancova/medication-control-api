require('dotenv').config({ path: '../.env.docker' });

const config = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: 'postgres',
    port: Number(process.env.DB_PORT)
};

module.exports = {
    development: config,
    test: config,
    production: config
};