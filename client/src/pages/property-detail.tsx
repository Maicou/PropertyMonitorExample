import { useParams, useLocation } from "wouter";
import { useProperty, useUpdateProperty, useDeleteProperty } from "@/hooks/use-properties";
import { useDocuments } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ComponentEditor } from "@/components/component-editor";
import { DocumentManager } from "@/components/document-manager";
import { StatusLegend } from "@/components/status-legend";
import { AlertCircle, ChevronLeft, Trash2 } from "lucide-react";
import { useState } from "react";

export function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const propertyId = Number(id);
  
  const { data: property, isLoading, error } = useProperty(propertyId);
  const { mutate: updateProperty, isPending: isUpdating } = useUpdateProperty();
  const { mutate: deleteProperty } = useDeleteProperty();
  const { data: documents = [] } = useDocuments(propertyId);
  
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState(property || {});

  if (isLoading) {
    return <div className="p-8 text-center">Lädt...</div>;
  }

  if (error || !property) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-destructive" />
        <p>Immobilie nicht gefunden</p>
      </div>
    );
  }

  const handleSaveBasicData = () => {
    updateProperty({ id: propertyId, ...editData });
    setEditing(false);
  };

  const currentYear = new Date().getFullYear();
  
  const getComponentStatus = (installYear?: number, nextServiceYear?: number) => {
    if (!installYear) return { status: 'unknown', daysUntilService: null };
    const yearsOld = currentYear - installYear;
    const daysUntilService = nextServiceYear ? (nextServiceYear - currentYear) * 365 : null;
    
    if (yearsOld > 25) return { status: 'critical', daysUntilService };
    if (yearsOld > 15) return { status: 'warning', daysUntilService };
    return { status: 'good', daysUntilService };
  };

  const components = [
    { 
      key: 'heating', 
      label: 'Heizung', 
      installYear: property.heatingInstallYear, 
      nextServiceYear: property.heatingNextServiceYear 
    },
    { 
      key: 'windows', 
      label: 'Fenster', 
      installYear: property.windowsInstallYear, 
      nextServiceYear: property.windowsNextServiceYear 
    },
    { 
      key: 'roof', 
      label: 'Dach', 
      installYear: property.roofInstallYear, 
      nextServiceYear: property.roofNextServiceYear 
    },
    { 
      key: 'facade', 
      label: 'Fassade', 
      installYear: property.facadeInstallYear, 
      nextServiceYear: property.facadeNextServiceYear 
    },
  ];

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this property?')) {
      deleteProperty(propertyId, {
        onSuccess: () => setLocation('/'),
      });
    }
  };

  const handleComponentUpdate = (componentKey: string, installYear: number, nextServiceYear: number) => {
    const updates: any = {};
    const keyMap: Record<string, [string, string]> = {
      heating: ['heatingInstallYear', 'heatingNextServiceYear'],
      windows: ['windowsInstallYear', 'windowsNextServiceYear'],
      roof: ['roofInstallYear', 'roofNextServiceYear'],
      facade: ['facadeInstallYear', 'facadeNextServiceYear'],
    };
    
    const [installKey, serviceKey] = keyMap[componentKey];
    updates[installKey] = installYear;
    updates[serviceKey] = nextServiceYear;
    
    updateProperty({ id: propertyId, ...updates });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setLocation('/')}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            data-testid="button-back"
          >
            <ChevronLeft className="w-5 h-5" />
            Zurück zum Dashboard
          </button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (!editing) {
                  setEditData(property);
                }
                setEditing(!editing);
              }}
              data-testid="button-edit"
            >
              {editing ? 'Fertig' : 'Bearbeiten'}
            </Button>
            <Button
              variant="destructive"
              size="icon"
              onClick={handleDelete}
              data-testid="button-delete"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Title Card */}
        <Card>
          <CardHeader>
            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Objekttyp</label>
                  <Select value={editData.type || property.type} onValueChange={(v) => setEditData({...editData, type: v})}>
                    <SelectTrigger data-testid="select-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Wohnung">Wohnung</SelectItem>
                      <SelectItem value="Grundstück">Grundstück</SelectItem>
                      <SelectItem value="Mehrfamilienhaus">Mehrfamilienhaus</SelectItem>
                      <SelectItem value="Haus">Haus</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Baujahr</label>
                    <Input
                      type="number"
                      value={editData.buildYear || property.buildYear}
                      onChange={(e) => setEditData({...editData, buildYear: Number(e.target.value)})}
                      data-testid="input-build-year"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Energieklasse</label>
                    <Select value={editData.energyClass || property.energyClass} onValueChange={(v) => setEditData({...editData, energyClass: v})}>
                      <SelectTrigger data-testid="select-energy">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(c => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Kaufpreis (€)</label>
                    <Input
                      type="number"
                      value={editData.purchasePrice || property.purchasePrice}
                      onChange={(e) => setEditData({...editData, purchasePrice: Number(e.target.value)})}
                      data-testid="input-price"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Darlehensbetrag (€)</label>
                    <Input
                      type="number"
                      value={editData.currentLoan || property.currentLoan}
                      onChange={(e) => setEditData({...editData, currentLoan: Number(e.target.value)})}
                      data-testid="input-loan"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Heizungsalter (Jahre)</label>
                    <Input
                      type="number"
                      value={editData.heatingAgeYears || property.heatingAgeYears}
                      onChange={(e) => setEditData({...editData, heatingAgeYears: Number(e.target.value)})}
                      data-testid="input-heating-age"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Letzte Fenstersanierung (Jahr)</label>
                    <Input
                      type="number"
                      value={editData.windowsRenovationYear || property.windowsRenovationYear}
                      onChange={(e) => setEditData({...editData, windowsRenovationYear: Number(e.target.value)})}
                      data-testid="input-windows-year"
                    />
                  </div>
                </div>

                <Button onClick={handleSaveBasicData} disabled={isUpdating} className="w-full" data-testid="button-save-basic">
                  {isUpdating ? 'Speichert...' : 'Speichern'}
                </Button>
              </div>
            ) : (
              <>
                <CardTitle className="text-3xl">
                  {property.type} • {property.buildYear}
                </CardTitle>
                <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Energieklasse</p>
                    <p className="font-semibold">{property.energyClass}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Kaufpreis</p>
                    <p className="font-semibold">€ {property.purchasePrice.toLocaleString('de-DE')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Darlehen</p>
                    <p className="font-semibold">€ {property.currentLoan.toLocaleString('de-DE')}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Eigenkapital</p>
                    <p className="font-semibold">€ {(property.purchasePrice - property.currentLoan).toLocaleString('de-DE')}</p>
                  </div>
                </div>
              </>
            )}
          </CardHeader>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="components" className="w-full">
          <TabsList className="grid w-full grid-cols-2" data-testid="tabs-detail">
            <TabsTrigger value="components" data-testid="tab-components">Komponenten</TabsTrigger>
            <TabsTrigger value="documents" data-testid="tab-documents">Dokumente</TabsTrigger>
          </TabsList>

          {/* Components Tab */}
          <TabsContent value="components" className="space-y-4">
            <div className="flex justify-end">
              <StatusLegend />
            </div>
            <div className="grid gap-4">
              {components.map((comp) => {
                const status = getComponentStatus(comp.installYear, comp.nextServiceYear);
                return (
                  <ComponentEditor
                    key={comp.key}
                    label={comp.label}
                    installYear={comp.installYear}
                    nextServiceYear={comp.nextServiceYear}
                    status={status.status}
                    daysUntilService={status.daysUntilService}
                    editing={editing}
                    onUpdate={(iy, nsy) => handleComponentUpdate(comp.key, iy, nsy)}
                    isLoading={isUpdating}
                  />
                );
              })}
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents">
            <DocumentManager propertyId={propertyId} documents={documents} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
