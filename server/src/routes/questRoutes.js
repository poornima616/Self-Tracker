import { Router } from 'express'
import {
  completeQuest,
  createQuest,
  deleteQuest,
  getQuest,
  listQuests,
  updateQuest,
} from '../controllers/questController.js'
import requireAuth from '../middleware/requireAuth.js'
import validateRequest from '../middleware/validateRequest.js'
import {
  createQuestSchema,
  listQuestsSchema,
  updateQuestSchema,
} from '../validators/questSchemas.js'

const questRouter = Router()

questRouter.use(requireAuth)
questRouter
  .route('/')
  .get(validateRequest(listQuestsSchema, 'query'), listQuests)
  .post(validateRequest(createQuestSchema), createQuest)
questRouter
  .route('/:id')
  .get(getQuest)
  .patch(validateRequest(updateQuestSchema), updateQuest)
  .delete(deleteQuest)
questRouter.post('/:id/complete', completeQuest)

export default questRouter
