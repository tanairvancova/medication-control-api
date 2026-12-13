require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
    "http://localhost",
    "http://127.0.0.1",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(process.env.CLIENT_URL || "")
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean)
];

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
}));

app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"]
    }
});

const db = require("./models");

const PORT = process.env.PORT || 3000;

app.set("io", io);

const medicationRoutes = require("./routes/medicationRoutes");
const authRoutes = require("./routes/auth");
const intakeRoutes = require("./routes/intakeRoutes");
const authMiddleware = require("./middleware/auth");

io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
        return next(new Error("Authentication required"));
    }

    try {
        socket.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        next(new Error("Invalid token"));
    }
});

app.get("/", (req, res) => {
    res.json({
        message: "Medication Control API is running"
    });
});

app.get("/health", (req, res) => {
    res.json({
        status: "ok"
    });
});

app.use("/medications", medicationRoutes);
app.use("/intakes", intakeRoutes);
app.use("/auth", authRoutes);

app.get("/profile", authMiddleware, async (req, res) => {
    try {
        const user = await db.User.findByPk(req.user.id, {
            attributes: ["id", "name", "email"]
        });

        if (!user) {
            return res.status(404).json({
                error: "Пользователь не найден"
            });
        }

        return res.json({
            message: "Доступ к профилю разрешён",
            user
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Ошибка получения профиля"
        });
    }
});

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        error: "Internal server error"
    });
});

io.on("connection", (socket) => {
    const userId = socket.user.id;
    const userRoom = `medication-updates-${userId}`;

    console.log(`User ${userId} connected:`, socket.id);

    socket.join(userRoom);

    socket.to(userRoom).emit("user connected", {
        message: "Пользователь подключился"
    });

    socket.on("disconnect", () => {
        console.log(`User ${userId} disconnected:`, socket.id);

        io.to(userRoom).emit("user disconnected", {
            message: "Пользователь отключился"
        });
    });
});

const startServer = async () => {
    try {
        await db.sequelize.authenticate();

        console.log("PostgreSQL connected");

        server.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO server is ready");
        });

    } catch (error) {
        console.error("Database connection error:", error.message);
        process.exit(1);
    }
};

startServer();