'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Car, Building, Package, Clipboard, FileText, Truck, Search, Edit2, Trash2, Check, X, AlertCircle, Calendar, Bell, Printer, CreditCard, Mail } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useUser, useAuth } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const MoyensGenerauxApp = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [vehicles, setVehicles] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [consumables, setConsumables] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [logistics, setLogistics] = useState([]);
  const [imputations, setImputations] = useState([]);
  const [courrier, setCourrier] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const savedData = localStorage.getItem('moyensGenerauxData');
        if (savedData) {
            const data = JSON.parse(savedData);
            setVehicles(data.vehicles || []);
            setMaintenance(data.maintenance || []);
            setConsumables(data.consumables || []);
            setEquipment(data.equipment || []);
            setContracts(data.contracts || []);
            setLogistics(data.logistics || []);
            setImputations(data.imputations || []);
            setCourrier(data.courrier || []);
        }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const data = { vehicles, maintenance, consumables, equipment, contracts, logistics, imputations, courrier };
        localStorage.setItem('moyensGenerauxData', JSON.stringify(data));
    }
  }, [vehicles, maintenance, consumables, equipment, contracts, logistics, imputations, courrier]);

  useEffect(() => {
    if (!user && !isUserLoading && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setEditingItem(null);
  };

  const getAlerts = () => {
    const alerts = [];
    
    vehicles.forEach(v => {
      if (v.nextMaintenance) {
        const days = Math.ceil((new Date(v.nextMaintenance) - new Date()) / (1000 * 60 * 60 * 24));
        if (days <= 7 && days >= 0) {
          alerts.push({ type: 'warning', message: `Entretien véhicule ${v.immatriculation} dans ${days} jours` });
        }
      }
    });

    contracts.forEach(c => {
      if (c.endDate) {
        const days = Math.ceil((new Date(c.endDate) - new Date()) / (1000 * 60 * 60 * 24));
        if (days <= 30 && days >= 0) {
          alerts.push({ type: 'warning', message: `Contrat ${c.name} expire dans ${days} jours` });
        }
      }
    });

    return alerts;
  };

  const DashboardView = () => {
    const alerts = getAlerts();
    
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground">Tableau de Bord</h2>
        
        {alerts.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <div className="flex items-start">
              <Bell className="w-5 h-5 text-yellow-600 mt-0.5 mr-2" />
              <div>
                <h3 className="font-semibold text-yellow-800 mb-2">Alertes et Notifications</h3>
                <ul className="space-y-1">
                  {alerts.map((alert, idx) => (
                    <li key={idx} className="text-sm text-yellow-700">• {alert.message}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-primary font-medium">Parc Automobile</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{vehicles.length}</p>
                </div>
                <Car className="w-12 h-12 text-primary/70" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Consommables</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{consumables.length}</p>
                </div>
                <Printer className="w-12 h-12 text-green-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Contrats Actifs</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{contracts.length}</p>
                </div>
                <FileText className="w-12 h-12 text-purple-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-600 font-medium">Maintenances</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{maintenance.length}</p>
                </div>
                <Building className="w-12 h-12 text-orange-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-teal-600 font-medium">Équipements</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{equipment.length}</p>
                </div>
                <Clipboard className="w-12 h-12 text-teal-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-indigo-600 font-medium">Logistique</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{logistics.length}</p>
                </div>
                <Truck className="w-12 h-12 text-indigo-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-rose-600 font-medium">Imputations</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{imputations.length}</p>
                </div>
                <CreditCard className="w-12 h-12 text-rose-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-cyan-600 font-medium">Courrier</p>
                  <p className="text-3xl font-bold text-foreground mt-2">{courrier.length}</p>
                </div>
                <Mail className="w-12 h-12 text-cyan-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const VehiclesView = () => {
    const filteredVehicles = vehicles.filter(v => 
      v.immatriculation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.marque?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Parc Automobile</h2>
          <Button onClick={() => openModal('vehicle')} className="bg-primary hover:bg-primary/90">
            <Plus className="w-5 h-5" />
            Ajouter un véhicule
          </Button>
        </div>

        <div className="mb-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-3 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Rechercher par immatriculation ou marque..."
              className="w-full pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4">
          {filteredVehicles.map(vehicle => (
            <Card key={vehicle.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{vehicle.immatriculation}</h3>
                    <p className="text-muted-foreground">{vehicle.marque} {vehicle.modele}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div><span className="font-medium">Année:</span> {vehicle.annee}</div>
                      <div><span className="font-medium">Kilométrage:</span> {vehicle.kilometrage} km</div>
                      <div><span className="font-medium">Affecté à:</span> {vehicle.affectation}</div>
                      {vehicle.nextMaintenance && (
                        <div><span className="font-medium">Prochain entretien:</span> {new Date(vehicle.nextMaintenance).toLocaleDateString()}</div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openModal('vehicle', vehicle)}>
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setVehicles(vehicles.filter(v => v.id !== vehicle.id))}>
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const MaintenanceView = () => {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Entretien et Maintenance</h2>
          <Button onClick={() => openModal('maintenance')} className="bg-orange-600 hover:bg-orange-700">
            <Plus className="w-5 h-5" />
            Nouvelle intervention
          </Button>
        </div>

        <div className="grid gap-4">
          {maintenance.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.location}</h3>
                    <p className="text-muted-foreground">{item.type}</p>
                    <div className="mt-2 text-sm">
                      <p><span className="font-medium">Date prévue:</span> {new Date(item.date).toLocaleDateString()}</p>
                      <p><span className="font-medium">Prestataire:</span> {item.provider}</p>
                      <p className="mt-1">{item.description}</p>
                      <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                        item.status === 'Terminé' ? 'bg-green-100 text-green-800' :
                        item.status === 'En cours' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openModal('maintenance', item)}>
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setMaintenance(maintenance.filter(m => m.id !== item.id))}>
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const ConsumablesView = () => {
    const filteredConsumables = consumables.filter(c =>
      c.cartouche?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.imprimante?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Consommables</h2>
          <Button onClick={() => openModal('consumable')} className="bg-green-600 hover:bg-green-700">
            <Plus className="w-5 h-5" />
            Ajouter un consommable
          </Button>
        </div>

        <div className="mb-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-3 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Rechercher par cartouche ou imprimante..."
              className="w-full pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom &amp; Prénoms</TableHead>
                  <TableHead>Fonction</TableHead>
                  <TableHead>Imprimante</TableHead>
                  <TableHead>Cartouche</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredConsumables.map(consumable => (
                  <TableRow key={consumable.id}>
                    <TableCell>{consumable.nomPrenoms}</TableCell>
                    <TableCell>{consumable.fonction}</TableCell>
                    <TableCell>{consumable.imprimante}</TableCell>
                    <TableCell>{consumable.cartouche}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => openModal('consumable', consumable)}>
                          <Edit2 className="w-5 h-5 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setConsumables(consumables.filter(s => s.id !== consumable.id))}>
                          <Trash2 className="w-5 h-5 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };

  const EquipmentView = () => {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Équipements et Matériel</h2>
          <Button onClick={() => openModal('equipment')} className="bg-teal-600 hover:bg-teal-700">
            <Plus className="w-5 h-5" />
            Ajouter un équipement
          </Button>
        </div>

        <div className="grid gap-4">
          {equipment.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.name}</h3>
                    <p className="text-muted-foreground">{item.category}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div><span className="font-medium">N° Inventaire:</span> {item.inventoryNumber}</div>
                      <div><span className="font-medium">Affecté à:</span> {item.assignedTo}</div>
                      <div><span className="font-medium">Date d'acquisition:</span> {new Date(item.acquisitionDate).toLocaleDateString()}</div>
                      <div><span className="font-medium">État:</span> {item.condition}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openModal('equipment', item)}>
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setEquipment(equipment.filter(e => e.id !== item.id))}>
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const ContractsView = () => {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Contrats Fournisseurs</h2>
          <Button onClick={() => openModal('contract')} className="bg-purple-600 hover:bg-purple-700">
            <Plus className="w-5 h-5" />
            Nouveau contrat
          </Button>
        </div>

        <div className="grid gap-4">
          {contracts.map(contract => (
            <Card key={contract.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{contract.name}</h3>
                    <p className="text-muted-foreground">{contract.supplier}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                      <div><span className="font-medium">Type:</span> {contract.type}</div>
                      <div><span className="font-medium">Montant:</span> {contract.amount} FCFA</div>
                      <div><span className="font-medium">Début:</span> {new Date(contract.startDate).toLocaleDateString()}</div>
                      <div><span className="font-medium">Fin:</span> {new Date(contract.endDate).toLocaleDateString()}</div>
                    </div>
                    <p className="mt-2 text-sm">{contract.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openModal('contract', contract)}>
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setContracts(contracts.filter(c => c.id !== contract.id))}>
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const LogisticsView = () => {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Logistique Interne</h2>
          <Button onClick={() => openModal('logistics')} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-5 h-5" />
            Nouvelle demande
          </Button>
        </div>

        <div className="grid gap-4">
          {logistics.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.type}</h3>
                    <p className="text-muted-foreground">{item.requester}</p>
                    <div className="mt-2 text-sm">
                      <p><span className="font-medium">Date demandée:</span> {new Date(item.requestedDate).toLocaleDateString()}</p>
                      <p className="mt-1">{item.description}</p>
                      <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${
                        item.status === 'Terminé' ? 'bg-green-100 text-green-800' :
                        item.status === 'En cours' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openModal('logistics', item)}>
                      <Edit2 className="w-5 h-5 text-blue-600" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setLogistics(logistics.filter(l => l.id !== item.id))}>
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  const ImputationView = () => {
    const summary = imputations.reduce((acc, item) => {
      const category = item.category || 'Non classé';
      if (!acc[category]) {
        acc[category] = 0;
      }
      acc[category] += parseFloat(item.amount) || 0;
      return acc;
    }, {});
  
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Imputation Budgétaire</h2>
          <Button onClick={() => openModal('imputation')} className="bg-rose-600 hover:bg-rose-700">
            <Plus className="w-5 h-5" />
            Nouvelle imputation
          </Button>
        </div>
  
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Synthèse par Catégorie</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-right">Montant Total (FCFA)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(summary).map(([category, total]) => (
                  <TableRow key={category}>
                    <TableCell className="font-medium">{category}</TableCell>
                    <TableCell className="text-right">{total.toLocaleString('fr-FR')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
  
        <Card>
          <CardHeader>
            <CardTitle>Détail des Imputations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Projet</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Montant (FCFA)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {imputations.map(item => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>{item.project}</TableCell>
                    <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">{parseFloat(item.amount || 0).toLocaleString('fr-FR')}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => openModal('imputation', item)}>
                          <Edit2 className="w-5 h-5 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setImputations(imputations.filter(i => i.id !== item.id))}>
                          <Trash2 className="w-5 h-5 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };
  
    const CourrierView = () => {
    const [analysisData, setAnalysisData] = useState([]);
    const [pivotData, setPivotData] = useState({ rows: [], columns: [], values: [] });
  
    useEffect(() => {
      const statuses = ['Nécessaire fait', 'Prise en charge', '(vide)'];
      const currentYear = new Date().getFullYear();
      const years = Array.from(new Set(courrier.map(c => c.annee || '(vide)'))).sort();
  
      const data = statuses.map(status => {
        const row = { status };
        let total = 0;
        years.forEach(year => {
          const count = courrier.filter(c => (c.status || '(vide)') === status && (c.annee || '(vide)') === year).length;
          row[year] = count;
          total += count;
        });
        row.total = total;
        return row;
      });

      const totalsRow = { status: 'Total général' };
      let grandTotal = 0;
      years.forEach(year => {
        const yearTotal = data.reduce((sum, row) => sum + (row[year] || 0), 0);
        totalsRow[year] = yearTotal;
        grandTotal += yearTotal;
      });
      totalsRow.total = grandTotal;
      
      data.push(totalsRow);

      setPivotData({
        rows: statuses.concat(['Total général']),
        columns: years.concat(['total']),
        values: data
      });

      const chartData = statuses.filter(s=> s !== '(vide)').map(status => {
          const entry = {name: status};
          years.filter(y => y !== '(vide)').forEach(year => {
              entry[year] = courrier.filter(c => (c.status || '(vide)') === status && c.annee === year).length;
          });
          return entry;
      });
      setAnalysisData(chartData);

    }, [courrier]);
  
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-foreground">Gestion du Courrier</h2>
          <Button onClick={() => openModal('courrier')} className="bg-cyan-600 hover:bg-cyan-700">
            <Plus className="w-5 h-5" />
            Nouveau courrier
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader><CardTitle>Analyse des Courriers</CardTitle></CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Nombre de courriers par statut et année</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Étiquettes de lignes</TableHead>
                    {pivotData.columns.filter(c => c !== 'total').map(col => <TableHead key={col}>{col}</TableHead>)}
                    <TableHead>Total général</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pivotData.values.map((row, rowIndex) => (
                    <TableRow key={rowIndex} className={row.status === 'Total général' ? 'font-bold bg-muted' : ''}>
                      <TableCell>{row.status}</TableCell>
                      {pivotData.columns.filter(c => c !== 'total').map(col => <TableCell key={col}>{row[col] || 0}</TableCell>)}
                       <TableCell>{row.total}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analysisData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="2023" fill="hsl(var(--chart-1))" />
                  <Bar dataKey="2024" fill="hsl(var(--chart-2))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
  
        <Card>
           <CardHeader><CardTitle>Liste des Courriers</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N°</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Année</TableHead>
                  <TableHead>N-Courrier</TableHead>
                  <TableHead>Objets</TableHead>
                  <TableHead>Objets Résumé</TableHead>
                  <TableHead>Expéditeur</TableHead>
                  <TableHead>Instruction Chef Cab</TableHead>
                  <TableHead>Observations</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courrier.map((item, index) => (
                  <TableRow key={item.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{item.date ? new Date(item.date).toLocaleDateString() : ''}</TableCell>
                    <TableCell>{item.annee}</TableCell>
                    <TableCell>{item.nCourrier}</TableCell>
                    <TableCell>{item.objets}</TableCell>
                    <TableCell>{item.objetsResume}</TableCell>
                    <TableCell>{item.expediteur}</TableCell>
                    <TableCell>{item.instructionChefCab}</TableCell>
                    <TableCell>{item.observations}</TableCell>
                    <TableCell>{item.status}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => openModal('courrier', item)}>
                          <Edit2 className="w-5 h-5 text-blue-600" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setCourrier(courrier.filter(c => c.id !== item.id))}>
                          <Trash2 className="w-5 h-5 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  };

  const Modal = () => {
    const [formData, setFormData] = useState(editingItem || {});

    const handleSave = () => {
      const newItem = {
        ...formData,
        id: editingItem?.id || Date.now().toString()
      };

      switch (modalType) {
        case 'vehicle':
          if (editingItem) {
            setVehicles(vehicles.map(v => v.id === editingItem.id ? newItem : v));
          } else {
            setVehicles([...vehicles, newItem]);
          }
          break;
        case 'maintenance':
          if (editingItem) {
            setMaintenance(maintenance.map(m => m.id === editingItem.id ? newItem : m));
          } else {
            setMaintenance([...maintenance, newItem]);
          }
          break;
        case 'consumable':
          if (editingItem) {
            setConsumables(consumables.map(s => s.id === editingItem.id ? newItem : s));
          } else {
            setConsumables([...consumables, newItem]);
          }
          break;
        case 'equipment':
          if (editingItem) {
            setEquipment(equipment.map(e => e.id === editingItem.id ? newItem : e));
          } else {
            setEquipment([...equipment, newItem]);
          }
          break;
        case 'contract':
          if (editingItem) {
            setContracts(contracts.map(c => c.id === editingItem.id ? newItem : c));
          } else {
            setContracts([...contracts, newItem]);
          }
          break;
        case 'logistics':
          if (editingItem) {
            setLogistics(logistics.map(l => l.id === editingItem.id ? newItem : l));
          } else {
            setLogistics([...logistics, newItem]);
          }
          break;
        case 'imputation':
          if (editingItem) {
            setImputations(imputations.map(i => i.id === editingItem.id ? newItem : i));
          } else {
            setImputations([...imputations, newItem]);
          }
          break;
        case 'courrier':
            if (editingItem) {
                setCourrier(courrier.map(c => c.id === editingItem.id ? newItem : c));
            } else {
                setCourrier([...courrier, newItem]);
            }
            break;
      }
      closeModal();
    };
    
    const handleSelectChange = (name, value) => {
        setFormData({ ...formData, [name]: value });
    };

    const renderForm = () => {
      switch (modalType) {
        case 'vehicle':
          return (
            <>
              <Input
                type="text"
                placeholder="Immatriculation"
                className="mb-3"
                value={formData.immatriculation || ''}
                onChange={(e) => setFormData({...formData, immatriculation: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Marque"
                className="mb-3"
                value={formData.marque || ''}
                onChange={(e) => setFormData({...formData, marque: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Modèle"
                className="mb-3"
                value={formData.modele || ''}
                onChange={(e) => setFormData({...formData, modele: e.target.value})}
              />
              <Input
                type="number"
                placeholder="Année"
                className="mb-3"
                value={formData.annee || ''}
                onChange={(e) => setFormData({...formData, annee: e.target.value})}
              />
              <Input
                type="number"
                placeholder="Kilométrage"
                className="mb-3"
                value={formData.kilometrage || ''}
                onChange={(e) => setFormData({...formData, kilometrage: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Affecté à"
                className="mb-3"
                value={formData.affectation || ''}
                onChange={(e) => setFormData({...formData, affectation: e.target.value})}
              />
              <Input
                type="date"
                placeholder="Prochain entretien"
                className="mb-3"
                value={formData.nextMaintenance || ''}
                onChange={(e) => setFormData({...formData, nextMaintenance: e.target.value})}
              />
            </>
          );
        
        case 'maintenance':
          return (
            <>
              <Input
                type="text"
                placeholder="Lieu/Bâtiment"
                className="mb-3"
                value={formData.location || ''}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
              />
              <Select onValueChange={(value) => handleSelectChange('type', value)} value={formData.type || ''}>
                <SelectTrigger className="mb-3"><SelectValue placeholder="Type d'intervention" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Plomberie">Plomberie</SelectItem>
                  <SelectItem value="Électricité">Électricité</SelectItem>
                  <SelectItem value="Climatisation">Climatisation</SelectItem>
                  <SelectItem value="Peinture">Peinture</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="date"
                placeholder="Date prévue"
                className="mb-3"
                value={formData.date || ''}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Prestataire"
                className="mb-3"
                value={formData.provider || ''}
                onChange={(e) => setFormData({...formData, provider: e.target.value})}
              />
              <Textarea
                placeholder="Description"
                className="mb-3"
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
              <Select onValueChange={(value) => handleSelectChange('status', value)} value={formData.status || 'Planifié'}>
                <SelectTrigger className="mb-3"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Planifié">Planifié</SelectItem>
                  <SelectItem value="En cours">En cours</SelectItem>
                  <SelectItem value="Terminé">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </>
          );

        case 'consumable':
          return (
            <>
              <Input
                type="text"
                placeholder="Nom &amp; Prénoms"
                className="mb-3"
                value={formData.nomPrenoms || ''}
                onChange={(e) => setFormData({...formData, nomPrenoms: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Fonction"
                className="mb-3"
                value={formData.fonction || ''}
                onChange={(e) => setFormData({...formData, fonction: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Imprimante"
                className="mb-3"
                value={formData.imprimante || ''}
                onChange={(e) => setFormData({...formData, imprimante: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Cartouche"
                className="mb-3"
                value={formData.cartouche || ''}
                onChange={(e) => setFormData({...formData, cartouche: e.target.value})}
              />
            </>
          );

        case 'equipment':
          return (
            <>
              <Input
                type="text"
                placeholder="Nom de l'équipement"
                className="mb-3"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Catégorie"
                className="mb-3"
                value={formData.category || ''}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
              />
              <Input
                type="text"
                placeholder="N° Inventaire"
                className="mb-3"
                value={formData.inventoryNumber || ''}
                onChange={(e) => setFormData({...formData, inventoryNumber: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Affecté à"
                className="mb-3"
                value={formData.assignedTo || ''}
                onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
              />
              <Input
                type="date"
                placeholder="Date d'acquisition"
                className="mb-3"
                value={formData.acquisitionDate || ''}
                onChange={(e) => setFormData({...formData, acquisitionDate: e.target.value})}
              />
              <Select onValueChange={(value) => handleSelectChange('condition', value)} value={formData.condition || 'Bon'}>
                <SelectTrigger className="mb-3"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Excellent">Excellent</SelectItem>
                  <SelectItem value="Bon">Bon</SelectItem>
                  <SelectItem value="Moyen">Moyen</SelectItem>
                  <SelectItem value="À remplacer">À remplacer</SelectItem>
                </SelectContent>
              </Select>
            </>
          );

        case 'contract':
          return (
            <>
              <Input
                type="text"
                placeholder="Nom du contrat"
                className="mb-3"
                value={formData.name || ''}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              <Input
                type="text"
                placeholder="Fournisseur"
                className="mb-3"
                value={formData.supplier || ''}
                onChange={(e) => setFormData({...formData, supplier: e.target.value})}
              />
              <Select onValueChange={(value) => handleSelectChange('type', value)} value={formData.type || ''}>
                <SelectTrigger className="mb-3"><SelectValue placeholder="Type de contrat" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Fournitures">Fournitures</SelectItem>
                  <SelectItem value="Services">Services</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Montant (FCFA)"
                className="mb-3"
                value={formData.amount || ''}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
              />
              <Input
                type="date"
                placeholder="Date de début"
                className="mb-3"
                value={formData.startDate || ''}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
              <Input
                type="date"
                placeholder="Date de fin"
                className="mb-3"
                value={formData.endDate || ''}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
              <Textarea
                placeholder="Description"
                className="mb-3"
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </>
          );

        case 'logistics':
          return (
            <>
              <Select onValueChange={(value) => handleSelectChange('type', value)} value={formData.type || ''}>
                <SelectTrigger className="mb-3"><SelectValue placeholder="Type de demande" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Déménagement">Déménagement</SelectItem>
                  <SelectItem value="Réservation salle">Réservation salle</SelectItem>
                  <SelectItem value="Mission">Mission</SelectItem>
                  <SelectItem value="Courrier">Courrier</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="text"
                placeholder="Demandeur"
                className="mb-3"
                value={formData.requester || ''}
                onChange={(e) => setFormData({...formData, requester: e.target.value})}
              />
              <Input
                type="date"
                placeholder="Date demandée"
                className="mb-3"
                value={formData.requestedDate || ''}
                onChange={(e) => setFormData({...formData, requestedDate: e.target.value})}
              />
              <Textarea
                placeholder="Description de la demande"
                className="mb-3"
                rows={3}
                value={formData.description || ''}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
              <Select onValueChange={(value) => handleSelectChange('status', value)} value={formData.status || 'En attente'}>
                <SelectTrigger className="mb-3"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="En attente">En attente</SelectItem>
                  <SelectItem value="En cours">En cours</SelectItem>
                  <SelectItem value="Terminé">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </>
          );

        case 'imputation':
          return (
            <>
              <Textarea
                placeholder="Description"
                className="mb-3"
                rows={2}
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
              <Select onValueChange={(value) => handleSelectChange('category', value)} value={formData.category || ''}>
                <SelectTrigger className="mb-3"><SelectValue placeholder="Catégorie" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fournitures de bureau">Fournitures de bureau</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Carburant">Carburant</SelectItem>
                  <SelectItem value="Services">Services</SelectItem>
                  <SelectItem value="Loyer">Loyer</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="text"
                placeholder="Projet (facultatif)"
                className="mb-3"
                value={formData.project || ''}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
              />
              <Input
                type="text"
                placeholder="Fournisseur (facultatif)"
                className="mb-3"
                value={formData.supplier || ''}
                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Montant (FCFA)"
                className="mb-3"
                value={formData.amount || ''}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
              <Input
                type="date"
                placeholder="Date"
                className="mb-3"
                value={formData.date || ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </>
          );

        case 'courrier':
            return (
              <>
                <Input type="date" placeholder="Date" className="mb-3" value={formData.date || ''} onChange={(e) => setFormData({...formData, date: e.target.value})} />
                <Input type="text" placeholder="Année" className="mb-3" value={formData.annee || ''} onChange={(e) => setFormData({...formData, annee: e.target.value})} />
                <Input type="text" placeholder="N-Courrier" className="mb-3" value={formData.nCourrier || ''} onChange={(e) => setFormData({...formData, nCourrier: e.target.value})} />
                <Input type="text" placeholder="Objets" className="mb-3" value={formData.objets || ''} onChange={(e) => setFormData({...formData, objets: e.target.value})} />
                <Textarea placeholder="Objets Résumé" className="mb-3" rows={2} value={formData.objetsResume || ''} onChange={(e) => setFormData({...formData, objetsResume: e.target.value})} />
                <Input type="text" placeholder="Expéditeur" className="mb-3" value={formData.expediteur || ''} onChange={(e) => setFormData({...formData, expediteur: e.target.value})} />
                <Textarea placeholder="Instruction Chef Cab" className="mb-3" rows={2} value={formData.instructionChefCab || ''} onChange={(e) => setFormData({...formData, instructionChefCab: e.target.value})} />
                <Textarea placeholder="Observations" className="mb-3" rows={2} value={formData.observations || ''} onChange={(e) => setFormData({...formData, observations: e.target.value})} />
                <Select onValueChange={(value) => handleSelectChange('status', value)} value={formData.status || ''}>
                  <SelectTrigger className="mb-3"><SelectValue placeholder="Statut" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Nécessaire fait">Nécessaire fait</SelectItem>
                    <SelectItem value="Prise en charge">Prise en charge</SelectItem>
                    <SelectItem value="(vide)">(vide)</SelectItem>
                  </SelectContent>
                </Select>
              </>
            );

        default:
          return null;
      }
    };

    return (
      <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="max-w-md w-full max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                  <DialogTitle>{editingItem ? 'Modifier' : 'Ajouter'}</DialogTitle>
              </DialogHeader>
              <div>
                  {renderForm()}
                  <DialogFooter className="flex gap-2 mt-4">
                      <Button onClick={handleSave} className="flex-1">
                          <Check className="w-5 h-5" />
                          Enregistrer
                      </Button>
                      <Button onClick={closeModal} variant="outline" className="flex-1">
                          <X className="w-5 h-5" />
                          Annuler
                      </Button>
                  </DialogFooter>
              </div>
          </DialogContent>
      </Dialog>
    );
  };
  
  if (isUserLoading) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  }
  
  if (!user) {
    return <div className="flex items-center justify-center min-h-screen">Veuillez vous connecter pour voir les ressources.</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground p-4 shadow-lg">
        <h1 className="text-2xl font-bold">Gestion des Moyens Généraux</h1>
        <p className="text-primary-foreground/80 text-sm mt-1">Système de gestion centralisée</p>
      </div>

      <div className="flex flex-col md:flex-row">
        <div className="md:w-64 bg-card shadow-lg">
          <nav className="p-4 space-y-2">
            {[
              { id: 'dashboard', label: 'Tableau de bord', icon: Calendar },
              { id: 'vehicles', label: 'Parc Automobile', icon: Car },
              { id: 'maintenance', label: 'Maintenance', icon: Building },
              { id: 'consumables', label: 'Consommable', icon: Printer },
              { id: 'equipment', label: 'Équipements', icon: Clipboard },
              { id: 'contracts', label: 'Contrats', icon: FileText },
              { id: 'logistics', label: 'Logistique', icon: Truck },
              { id: 'imputation', label: 'Imputation', icon: CreditCard },
              { id: 'courrier', label: 'Courrier', icon: Mail }
            ].map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant={activeTab === id ? 'default' : 'ghost'}
                onClick={() => setActiveTab(id)}
                className="w-full justify-start gap-3 px-4 py-3"
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{label}</span>
              </Button>
            ))}
          </nav>
        </div>

        <div className="flex-1 p-6">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'vehicles' && <VehiclesView />}
          {activeTab === 'maintenance' && <MaintenanceView />}
          {activeTab === 'consumables' && <ConsumablesView />}
          {activeTab === 'equipment' && <EquipmentView />}
          {activeTab === 'contracts' && <ContractsView />}
          {activeTab === 'logistics' && <LogisticsView />}
          {activeTab === 'imputation' && <ImputationView />}
          {activeTab === 'courrier' && <CourrierView />}
        </div>
      </div>

      <Modal />
    </div>
  );
};

export default MoyensGenerauxApp;
