import { z } from 'zod'

export const wishSchema = z.object({
  body: z
    .string()
    .min(1, 'A wish cannot be empty.')
    .max(280, 'Keep your wish to 280 characters.'),
  fountainSlug: z.string().min(1),
  sessionToken: z.string().min(1),
})

export type WishFormValues = z.infer<typeof wishSchema>

export const addCoinSchema = z.object({
  wishId: z.string().uuid(),
  fountainId: z.string().uuid(),
  sessionToken: z.string().min(1),
})

export type AddCoinValues = z.infer<typeof addCoinSchema>
