import express from "express";
import {
  getUsers,
  updateUserRole,
  deleteUser,
} from "../controllers/userController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorizeRoles("Admin"), getUsers);
router.put("/:id/role", protect, authorizeRoles("Admin"), updateUserRole);
router.delete("/:id", protect, authorizeRoles("Admin"), deleteUser);

export default router;