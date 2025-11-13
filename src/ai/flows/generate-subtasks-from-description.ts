'use server';
/**
 * @fileOverview This file defines a Genkit flow that generates a detailed list of subtasks,
 * schedule, and required resources based on a user-provided task description.
 *
 * - generateSubtasks - A function that triggers the subtask generation flow.
 * - GenerateSubtasksInput - The input type for the generateSubtasks function.
 * - GenerateSubtasksOutput - The return type for the generateSubtasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSubtasksInputSchema = z.object({
  taskDescription: z
    .string()
    .describe('A detailed description of the complex task to be broken down.'),
});
export type GenerateSubtasksInput = z.infer<typeof GenerateSubtasksInputSchema>;

const GenerateSubtasksOutputSchema = z.object({
  subtasks: z
    .array(z.object({
      name: z.string().describe('The name of the subtask.'),
      estimatedSchedule: z
        .string()
        .describe('An estimated schedule for the subtask (e.g., 1 day, 3 weeks).'),
      requiredResources: z
        .string()
        .describe('A list of resources required for the subtask.'),
    }))
    .describe('A list of subtasks with their estimated schedules and required resources.'),
});
export type GenerateSubtasksOutput = z.infer<typeof GenerateSubtasksOutputSchema>;

export async function generateSubtasks(input: GenerateSubtasksInput): Promise<GenerateSubtasksOutput> {
  return generateSubtasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSubtasksPrompt',
  input: {schema: GenerateSubtasksInputSchema},
  output: {schema: GenerateSubtasksOutputSchema},
  prompt: `You are an expert project manager. Your task is to break down complex tasks into smaller, manageable subtasks. For each subtask, provide an estimated schedule and list the required resources.

Task Description: {{{taskDescription}}}

Your response should be a JSON object with a "subtasks" field. Each object in the array should have "name", "estimatedSchedule", and "requiredResources" fields.`, 
});

const generateSubtasksFlow = ai.defineFlow(
  {
    name: 'generateSubtasksFlow',
    inputSchema: GenerateSubtasksInputSchema,
    outputSchema: GenerateSubtasksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
