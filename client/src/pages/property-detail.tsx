import { useParams, useLocation } from "wouter";
import { useProperty, useUpdateProperty, useDeleteProperty } from "@/hooks/use-properties";
import { useDocuments } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ComponentEditor } from "@/components/component-editor";
import { DocumentManager } from "@/components/document-manager";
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

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (error || !property) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="w-8 h-8 mx-auto mb-2 text-destructive" />
        <p>Property not found</p>
      </div>
    );
  }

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
            Back to Dashboard
          </button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setEditing(!editing)}
              data-testid="button-edit"
            >
              {editing ? 'Done' : 'Edit'}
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
            <CardTitle className="text-3xl">
              {property.type} • {property.buildYear}
            </CardTitle>
            <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
              <div>
                <p className="text-muted-foreground">Energy Class</p>
                <p className="font-semibold">{property.energyClass}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Purchase Price</p>
                <p className="font-semibold">€ {property.purchasePrice.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Current Loan</p>
                <p className="font-semibold">€ {property.currentLoan.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Equity</p>
                <p className="font-semibold">€ {(property.purchasePrice - property.currentLoan).toLocaleString()}</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="components" className="w-full">
          <TabsList className="grid w-full grid-cols-2" data-testid="tabs-detail">
            <TabsTrigger value="components" data-testid="tab-components">Components</TabsTrigger>
            <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
          </TabsList>

          {/* Components Tab */}
          <TabsContent value="components" className="space-y-4">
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
