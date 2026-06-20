const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./src/config/database");
const authRoutes = require("./src/routes/authRoutes");
const companyRoutes = require("./src/routes/companyRoutes");
const experienceRoutes = require("./src/routes/experienceRoutes");
const errorHandler = require("./src/middlewares/errorHandler");
dotenv.config();
const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/experiences", experienceRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("Server is successfully running");
    });
    console.log("connnected to DB successfully");
  })
  .catch((err) => {
    console.log("DB connection failed ", err);
  });
