require('dotenv').config({ path: '../.env.docker' });

const config = {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: 'postgres',
    port: Number(process.env.DB_PORT || 5432)
};

const productionConfig = {
    dialect: 'postgres',
    use_env_variable: 'DATABASE_URL',
    dialectOptions: {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    }
};

module.exports = {
    development: config,
    test: config,
    production: productionConfig
};