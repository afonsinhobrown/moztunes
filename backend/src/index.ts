import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import "./lib/asyncErrors";
import { router } from "./routes";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: "*"
  })
);
app.use(express.json());

app.use("/api", router);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`MozTunes backend running on port ${PORT}`);
});

