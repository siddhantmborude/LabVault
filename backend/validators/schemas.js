
import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email(),
    password: z.string().min(6).max(128),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }),
});

export const equipmentSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2),
    assetCode: z.string().trim().min(2),
    category: z.string().trim().min(2),
    location: z.string().trim().min(2),
    description: z.string().max(500).optional(),
  }),
});

export const borrowSchema = z.object({
  body: z.object({
    equipment: objectId,
    purpose: z.string().trim().min(5).max(500),
    borrowDate: z.coerce.date(),
    expectedReturnDate: z.coerce.date(),
  }).refine(
    (data) => data.expectedReturnDate > data.borrowDate,
    { message: "Return date must be after borrow date" }
  ),
});

export const maintenanceSchema = z.object({
  body: z.object({
    equipment: objectId,
    issue: z.string().trim().min(5).max(1000),
    priority: z.enum(["Low", "Medium", "High"]).optional(),
  }),
});
