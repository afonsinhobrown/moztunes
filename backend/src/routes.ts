import { Router } from "express";
import { authRouter } from "./routes/auth";
import { artistsRouter } from "./routes/artists";
import { catalogRouter } from "./routes/catalog";
import { healthRouter } from "./routes/health";
import { ordersRouter } from "./routes/orders";
import { playbackRouter } from "./routes/playback";
import { downloadRouter } from "./routes/download";

export const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/artists", artistsRouter);
router.use("/catalog", catalogRouter);
router.use("/orders", ordersRouter);
router.use("/playback", playbackRouter);
router.use("/download", downloadRouter);

