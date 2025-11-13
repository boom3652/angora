"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { GenerateSubtasksOutput } from '@/ai/flows/generate-subtasks-from-description';
import { generateSubtasksAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Clock, List, CalendarPlus, Loader2 } from 'lucide-react';

const formSchema = z.object({
  description: z.string().min(10, {
    message: 'La description doit contenir au moins 10 caractères.',
  }),
});

type Subtask = GenerateSubtasksOutput['subtasks'][0];

export function TaskGenerator() {
  const [subtasks, setSubtasks] = useState<Subtask[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSubtasks(null);

    const result = await generateSubtasksAction(values.description);

    setIsLoading(false);

    if (result.success && result.data) {
      setSubtasks(result.data);
      toast({
        title: 'Génération réussie',
        description: 'Vos sous-tâches sont prêtes.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Erreur de génération',
        description: result.error || 'Une erreur inconnue est survenue.',
      });
    }
  }

  function createGoogleCalendarLink(subtask: Subtask) {
    const baseUrl = 'https://www.google.com/calendar/render?action=TEMPLATE';
    const title = encodeURIComponent(subtask.name);
    const details = encodeURIComponent(
      `Ressources nécessaires : ${subtask.requiredResources}\nEstimation de la durée : ${subtask.estimatedSchedule}`
    );
    return `${baseUrl}&text=${title}&details=${details}`;
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <Card className="max-w-3xl mx-auto shadow-lg border-2 border-primary/20">
        <CardHeader>
          <CardTitle className="text-3xl font-headline tracking-tight">Générateur de Tâches</CardTitle>
          <CardDescription className="text-base">
            Décrivez une tâche complexe et laissez l'IA la décomposer pour vous en un plan d'action.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg">Description de la tâche</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Ex: Organiser un séminaire d'entreprise pour 100 participants à Lisbonne en octobre."
                        className="min-h-[120px] resize-y text-base"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} size="lg" className="w-full text-lg">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  'Créer le plan d\'action'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="max-w-3xl mx-auto mt-8 space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-36" />
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {subtasks && subtasks.length > 0 && (
        <div className="max-w-3xl mx-auto mt-12">
          <h2 className="text-2xl font-headline mb-4 text-center">Votre Plan d'Action</h2>
          <div className="space-y-4">
            {subtasks.map((subtask, index) => (
              <Card key={index} className="transition-all hover:shadow-xl hover:-translate-y-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <span className="flex-shrink-0 grid place-items-center h-8 w-8 rounded-full bg-primary/20 text-primary-foreground font-bold">{index + 1}</span>
                    <span className="text-xl">{subtask.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pl-14">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="mr-2 h-4 w-4 text-primary" />
                    <strong>Estimation :&nbsp;</strong> {subtask.estimatedSchedule}
                  </div>
                  <div className="flex items-start text-sm">
                    <List className="mr-2 h-4 w-4 mt-1 shrink-0 text-primary" />
                    <div>
                      <strong className="text-muted-foreground">Ressources nécessaires :</strong>
                      <p className="text-foreground">{subtask.requiredResources}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pl-14">
                  <Button asChild variant="outline">
                    <a href={createGoogleCalendarLink(subtask)} target="_blank" rel="noopener noreferrer">
                      <CalendarPlus className="mr-2 h-4 w-4" />
                      Planifier dans Google Agenda
                    </a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
