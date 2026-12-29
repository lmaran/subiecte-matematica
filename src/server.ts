import express from "express";
import config from "./config.js";

const app = express();
// const port = 1420;

const port = config.port;

app.get("/", (req, res) => {
  res.send("Hello world!");
});

app.listen(port, () => {
  console.log(`Listening on port ${port} și environment ${config.env}`);
});
