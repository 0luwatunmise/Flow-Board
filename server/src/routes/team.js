import express from 'express'
import { createTeam, getTeam } from '../controllers/team'

const router = express.Router()

router.route('/').post(createTeam).get(getTeam)
router.route('/:id/members')

export default router
