const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const authRoutes = require("../../members/Member-04/backend/routes/authRoutes");
const communityRoutes = require("../../members/Member-05/backend/routes/communityRoutes");
const postRoutes = require("../../members/Member-06/backend/routes/postRoutes");
const eventRoutes = require("../../members/Member-07/backend/routes/eventRoutes");
const opportunityRoutes = require("../../members/Member-07/backend/routes/opportunityRoutes");
const businessRoutes = require("../../members/Member-08/backend/routes/businessRoutes");
const notificationRoutes = require("../../members/Member-09/backend/routes/notificationRoutes");
const reportRoutes = require("../../members/Member-09/backend/routes/reportRoutes");
const mediaRoutes = require("./routes/mediaRoutes");

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const healthResponse = (_req, res) => res.status(200).json({
  success: true,
  data: { service: "MosaicLink API", status: "healthy" },
  message: "API is ready."
});

app.get("/api/health", healthResponse);
app.get("/api/v1/health", healthResponse);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/communities", communityRoutes);
app.use("/api/v1/posts", postRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/opportunities", opportunityRoutes);
app.use("/api/v1/businesses", businessRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/media", mediaRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    success: false,
    data: null,
    message: "An unexpected server error occurred."
  });
});

app.use((req, res) => res.status(404).json({
  success: false,
  data: null,
  message: `Route not found: ${req.method} ${req.originalUrl}`
}));

module.exports = app;