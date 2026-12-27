require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRouter=require("./routers/authRouters")

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL ,credentials:true}));
app.use(express.json());
app.use(morgan("dev"));

// app.get("/api/health", (req, res) =>
//   res.json({ success: true, message: "KisanConnect API running" })
// );


// Auth Router
app.use("/api/auth", authRouter);

// central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(process.env.PORT || 5000, () => {
            console.log("Server running on port 5000");
        });
    })
    .catch((err) => {
        console.log("MongoDB Error:", err.message);
    });