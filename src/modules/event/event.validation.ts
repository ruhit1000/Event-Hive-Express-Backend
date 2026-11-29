import { z } from "zod";

export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z.string().refine((v) => !isNaN(Date.parse(v)), "Must be a valid date"),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z.number().int("Must be a whole number").min(1, "Must be at least 1"),
  price: z
    .number()
    .min(0, "Must be 0 or greater")
    .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-8, "Max 2 decimal places"),
});

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty"),
    description: z.string().trim().min(1, "Description cannot be empty"),
    category: z.string().trim().min(1, "Category cannot be empty"),
    date: z.string().refine((v) => !isNaN(Date.parse(v)), "Must be a valid date"),
    location: z.string().trim().min(1, "Location cannot be empty"),
    total_seats: z.number().int("Must be a whole number").min(1, "Must be at least 1"),
    price: z
      .number()
      .min(0, "Must be 0 or greater")
      .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-8, "Max 2 decimal places"),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });
