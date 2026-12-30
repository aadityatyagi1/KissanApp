require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const authRouter = require("./routers/authRouters");
const userRouter = require("./routers/userRouter");
const fielsRouter=require("./routers/fieldRouter");
const financeCrudRouter=require("./routers/financeCrudRoutes");

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// app.get("/api/health", (req, res) =>
//   res.json({ success: true, message: "KisanConnect API running" })
// );

// Auth Router
app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/fields",fielsRouter)
app.use("/api", financeCrudRouter);    // /crops /expenses /income /household

// central error handler
app.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE")
    ((err.status = 400), (err.message = "Image must be under 2 MB"));
  if (err.message?.startsWith("Only JPG")) err.status = 400;
  console.error(err);
  res.status(err.status || 500).json({ success: false, message: err.message });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((err) => {
    console.log("MongoDB Error:", err.message);
  });
