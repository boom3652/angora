'use server';

/**
 * @fileOverview Summarizes a task description using AI.
 *
 * - summarizeTaskDescription - A function that summarizes a task description.
 * - SummarizeTaskDescriptionInput - The input type for the summarizeTaskDescription function.
 * - SummarizeTaskDescriptionOutput - The return type for the summarizeTaskDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeTaskDescriptionInputSchema = z.object({
  taskDescription: z
    .string()
    .describe('A description of the task that needs to be summarized.'),
});
export type SummarizeTaskDescriptionInput = z.infer<typeof SummarizeTaskDescriptionInputSchema>;

const SummarizeTaskDescriptionOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the task description.'),
});
export type SummarizeTaskDescriptionOutput = z.infer<typeof SummarizeTaskDescriptionOutputSchema>;

export async function summarizeTaskDescription(
  input: SummarizeTaskDescriptionInput
): Promise<SummarizeTaskDescriptionOutput> {
  return summarizeTaskDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeTaskDescriptionPrompt',
  input: {schema: SummarizeTaskDescriptionInputSchema},
  output: {schema: SummarizeTaskDescriptionOutputSchema},
  prompt: `Summarize the following task description in a concise manner:\n\n{{{taskDescription}}}`,
});

const summarizeTaskDescriptionFlow = ai.defineFlow(
  {
    name: 'summarizeTaskDescriptionFlow',
    inputSchema: SummarizeTaskDescriptionInputSchema,
    outputSchema: SummarizeTaskDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
