'use client';

import { useMemo, useEffect } from 'react';
import { collection } from 'firebase/firestore';
import { useCollection, useFirestore, useUser, useAuth, useMemoFirebase } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building, Printer, User as UserIcon } from 'lucide-react';
import type { Printer as PrinterType, PrinterUser, RenovationProject } from '@/lib/types';
import { format } from 'date-fns';

function getInitials(name: string) {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('');
}

function PrinterUsersList() {
  const firestore = useFirestore();
  const { user } = useUser();

  const printerUsersQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'printerUsers') : null),
    [firestore, user]
  );
  const printersQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'printers') : null),
    [firestore, user]
  );

  const { data: printerUsers, isLoading: isLoadingUsers } = useCollection<PrinterUser>(printerUsersQuery);
  const { data: printers, isLoading: isLoadingPrinters } = useCollection<PrinterType>(printersQuery);

  const printersMap = useMemo(() => {
    if (!printers) return new Map<string, PrinterType>();
    return printers.reduce((acc, printer) => {
      acc.set(printer.id, printer);
      return acc;
    }, new Map<string, PrinterType>());
  }, [printers]);
  
  if (isLoadingUsers || isLoadingPrinters) {
    return <div>Chargement des utilisateurs d'imprimantes...</div>;
  }
  
  if (!printerUsers || printerUsers.length === 0) {
    return <p>Aucun utilisateur d'imprimante trouvé.</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <UserIcon className="mr-2" />
          Utilisateurs d'imprimantes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Département</TableHead>
              <TableHead>Imprimante</TableHead>
              <TableHead>Numéro de cartouche</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {printerUsers.map((user) => {
              const printer = printersMap.get(user.printerId);
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={`https://i.pravatar.cc/150?u=${user.id}`} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.department}</TableCell>
                  <TableCell>{printer?.model ?? 'N/A'}</TableCell>
                  <TableCell>{printer?.cartridgeNumber ?? 'N/A'}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function RenovationProjectsList() {
  const firestore = useFirestore();
  const { user } = useUser();
  const renovationProjectsQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'renovationProjects') : null),
    [firestore, user]
  );
  const { data: projects, isLoading } = useCollection<RenovationProject>(renovationProjectsQuery);

  if (isLoading) {
    return <div>Chargement des projets de rénovation...</div>;
  }
  
  if (!projects || projects.length === 0) {
    return <p>Aucun projet de rénovation trouvé.</p>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Building className="mr-2" />
          Projets de rénovation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Date de début</TableHead>
              <TableHead>Date de fin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((project) => (
              <TableRow key={project.id}>
                <TableCell>{project.description}</TableCell>
                <TableCell>{format(new Date(project.startDate), 'dd/MM/yyyy')}</TableCell>
                <TableCell>{format(new Date(project.endDate), 'dd/MM/yyyy')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  if (isUserLoading) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  }
  
  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Veuillez vous connecter pour voir les ressources.</div>;
  }

  return (
    <main className="container mx-auto p-4 md:p-8">
      <h1 className="text-3xl font-bold mb-6">Tableau de Bord des Ressources</h1>
      <Tabs defaultValue="printers">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="printers">
            <Printer className="mr-2" /> Imprimantes
          </TabsTrigger>
          <TabsTrigger value="renovations">
            <Building className="mr-2" /> Rénovations
          </TabsTrigger>
        </TabsList>
        <TabsContent value="printers" className="mt-6">
          <PrinterUsersList />
        </TabsContent>
        <TabsContent value="renovations" className="mt-6">
          <RenovationProjectsList />
        </TabsContent>
      </Tabs>
    </main>
  );
}
