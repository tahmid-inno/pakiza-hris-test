import { z } from "zod";

export const loginSchema = z.object({
  user_id: z
    .string()
    .trim()
    .min(1, "User ID is required"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const workspaceSchema = z.object({
  company_id: z.string().min(1, "Please select a company"),
  area_id: z.string().min(1, "Please select a section"),
});

export type WorkspaceFormValues = z.infer<typeof workspaceSchema>;
