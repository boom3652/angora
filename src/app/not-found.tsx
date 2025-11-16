import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <AlertTriangle className="mx-auto h-16 w-16 text-destructive" />
        <h1 className="mt-4 text-4xl font-bold tracking-tight">404</h1>
        <p className="mt-2 text-2xl font-semibold">Page non trouvée</p>
        <p className="mt-4 text-muted-foreground">
          Désolé, nous n'avons pas trouvé la page que vous recherchez.
        </p>
        <Button asChild className="mt-6">
          <Link href="/">Retour à l'accueil</Link>
        </Button>
      </div>
    </div>
  );
}
