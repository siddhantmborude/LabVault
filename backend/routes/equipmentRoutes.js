
import express from "express";
import {
  getEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "../controllers/equipmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import { validate } from "../middleware/validate.js";
import { equipmentSchema } from "../validators/schemas.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.get("/", protect, getEquipment);

router.post(
  "/",
  protect,
  authorizeRoles("Admin", "Lab Assistant"),
  validate(equipmentSchema),
  createEquipment
);

router.put(
  "/:id",
  protect,
  authorizeRoles("Admin", "Lab Assistant"),
  validateObjectId,
  validate(equipmentSchema),
  updateEquipment
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("Admin"),
  validateObjectId,
  deleteEquipment
);

export default router;
