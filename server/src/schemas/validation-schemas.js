import { z } from "zod";

const nameSchema = (entity) =>
  z
    .string()
    .trim()
    .min(1, `${entity ? `${entity} ` : ""}name is required`)
    .max(
      100,
      `${entity ? `${entity} ` : ""}name must be 100 characters or fewer`,
    );

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Please provide a valid email address"));

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(128, "Password must be 128 characters or fewer");

export const registrationSchema = z
  .object({
    name: nameSchema(""),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const addMemberSchema = z.object({
  email: emailSchema,
});

export const createBoardSchema = z.object({
  name: nameSchema("Board"),
});

export const createColumnSchema = z.object({
  name: nameSchema("Column"),
});

export const reorderColumnSchema = z.object({
  prevColId: z.string().nullable(),
  nextColId: z.string().nullable(),
});

export const createCardSchema = z.object({
  title: z.string().trim().min(1, "Card title is required").max(200),
  description: z.string().trim().max(5000).optional(),
});

export const updateCardSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Card title is required")
      .max(200)
      .optional(),
    description: z.string().trim().max(5000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one card field must be provided",
  });

export const moveCardSchema = z.object({
  targetColId: z.string().min(1, "Target column is required"),
  prevCardId: z.string().nullable(),
  nextCardId: z.string().nullable(),
});
