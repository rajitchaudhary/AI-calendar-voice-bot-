import express from 'express';
import { processVoiceCommand, listUpcomingEvents } from '../controllers/voiceController.js';

const router = express.Router();

router.post('/process', processVoiceCommand);
router.post('/events', listUpcomingEvents);

export default router;
