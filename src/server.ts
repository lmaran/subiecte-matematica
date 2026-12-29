import express from "express";
import config from "./config.js";

const app = express();
const port = config.port;

// Health Check
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// Deployment Check
app.get("/check", (_req, res) => {
  res.send("subiecte-matematica-blue-production");
});

app.get("/", (req, res) => {
  res.send("Hello world!");
});

app.listen(port, () => {
  console.log(`Listening on port ${port} și environment ${config.env}`);
});
