
import express from "express";
import {
  createMaintenance,
  getMaintenance,
  updateMaintenance,
} from "../controllers/maintenanceController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { maintenanceSchema } from "../validators/schemas.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.post("/", protect, validate(maintenanceSchema), createMaintenance);
router.get("/", protect, getMaintenance);

router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "Lab Assistant"),
  validateObjectId,
  updateMaintenance
);

export default router;
