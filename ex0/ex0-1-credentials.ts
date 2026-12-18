import { z } from 'zod';

export const SignInSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(128),
});

export const RegistrationSchema = SignInSchema.extend({
  displayName: z.string().trim().min(2).max(60),
});

export type SignInValues = z.infer<typeof SignInSchema>;
export type RegistrationValues = z.infer<typeof RegistrationSchema>;
