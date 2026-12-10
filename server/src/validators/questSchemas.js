import { z } from 'zod'
import { ATTRIBUTES, QUEST_REWARDS } from '../config/gameRules.js'

const difficultySchema = z.enum(Object.keys(QUEST_REWARDS))
const attributeSchema = z.enum(ATTRIBUTES)
const dueDateSchema = z.coerce.date().nullable().optional()

const createQuestSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    description: z.string().trim().max(1000).optional(),
    difficulty: difficultySchema,
    attribute: attributeSchema,
    dueDate: dueDateSchema,
  })
  .strict()

const updateQuestSchema = z
  .object({
    title: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(1000).optional(),
    difficulty: difficultySchema.optional(),
    attribute: attributeSchema.optional(),
    dueDate: dueDateSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one field is required.')

const listQuestsSchema = z.object({
  status: z.enum(['pending', 'completed']).optional(),
  difficulty: difficultySchema.optional(),
  attribute: attributeSchema.optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(['createdAt', 'dueDate']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
})

export { createQuestSchema, listQuestsSchema, updateQuestSchema }
