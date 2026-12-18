
import express from "express";
import {
  createRequest,
  getRequests,
  approveRequest,
  rejectRequest,
  returnEquipment,
} from "../controllers/borrowController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { borrowSchema } from "../validators/schemas.js";
import validateObjectId from "../middleware/validateObjectId.js";

const router = express.Router();

router.post(
  "/",
  protect,
  authorizeRoles("Student"),
  validate(borrowSchema),
  createRequest
);

router.get("/", protect, getRequests);

router.put("/:id/approve", protect, authorizeRoles("Admin", "Lab Assistant"), validateObjectId, approveRequest);
router.put("/:id/reject", protect, authorizeRoles("Admin", "Lab Assistant"), validateObjectId, rejectRequest);
router.put("/:id/return", protect, authorizeRoles("Admin", "Lab Assistant"), validateObjectId, returnEquipment);

export default router;
  