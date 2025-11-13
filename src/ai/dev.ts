import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-task-description.ts';
import '@/ai/flows/generate-subtasks-from-description.ts';