import cors from "cors";
import express from "express";
import { getModalityBundle } from "./bundle.js";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/modalities/computer-vision", (_req, res) => {
  res.json(getModalityBundle().computer_vision);
});

app.get("/api/modalities/emg", (_req, res) => {
  res.json(getModalityBundle().emg);
});

app.get("/api/modalities/infrared", (_req, res) => {
  res.json(getModalityBundle().infrared);
});

app.get("/api/aggregated", (_req, res) => {
  res.json(getModalityBundle().aggregated);
});

app.listen(PORT, () => {
  console.log(`Squat dashboard API at http://localhost:${PORT}`);
});
