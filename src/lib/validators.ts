import { z } from "zod";
import { isAtLeast18 } from "./utils";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .max(24)
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

export const onboardingProfileSchema = z.object({
  legalFirstName: z.string().trim().min(1, "First name is required").max(60),
  legalLastName: z.string().trim().min(1, "Surname is required").max(60),
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date of birth")
    .refine((val) => {
      const parsed = new Date(`${val}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && isAtLeast18(parsed);
    }, "You must be at least 18 years old to join Take a Break"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms to continue" }),
  }),
});

export const interestsSchema = z.object({
  interests: z
    .array(z.string().trim().min(1).max(40))
    .max(12, "Too many interests selected"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  bio: z.string().trim().max(320, "Bio must be 320 characters or less").optional().or(z.literal("")),
  homeCity: z.string().trim().max(80).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
});

export const wishlistToggleSchema = z.object({
  targetType: z.enum(["DESTINATION", "COHORT"]),
  targetId: z.string().trim().min(1),
});

export const chatMessageSchema = z.object({
  body: z.string().trim().min(1, "Message cannot be empty").max(1000),
});

export const createPollSchema = z.object({
  question: z.string().trim().min(4, "Ask a short question").max(160),
  options: z
    .array(z.string().trim().min(1).max(80))
    .min(2, "Add at least 2 options")
    .max(6, "Maximum 6 options"),
});

export const votePollSchema = z.object({
  optionId: z.string().trim().min(1),
});
