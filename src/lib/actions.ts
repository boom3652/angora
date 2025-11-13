'use server';

import { generateSubtasks, type GenerateSubtasksOutput } from '@/ai/flows/generate-subtasks-from-description';

export async function generateSubtasksAction(taskDescription: string): Promise<{ success: boolean, data?: GenerateSubtasksOutput['subtasks'], error?: string }> {
  if (!taskDescription || taskDescription.trim().length < 10) {
    return { success: false, error: "La description doit contenir au moins 10 caractères." };
  }
  
  try {
    const result = await generateSubtasks({ taskDescription });
    
    if (!result || !result.subtasks || result.subtasks.length === 0) {
        return { success: false, error: "L'IA n'a pas pu générer de sous-tâches. Essayez une description plus détaillée." };
    }

    return { success: true, data: result.subtasks };
  } catch (error) {
    console.error('Error generating subtasks:', error);
    return { success: false, error: "Une erreur inattendue s'est produite lors de la génération des tâches. Veuillez réessayer." };
  }
}
