import { z } from 'zod';

export const Profile = z.object({
  userId: z.string().uuid(),
  displayName: z.string().min(1).max(120).nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Profile = z.infer<typeof Profile>;

export const UpdateProfileInput = z.object({
  displayName: z.string().min(1).max(120),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileInput>;
