import { useMemo } from "react";
import { useLocation } from "wouter";
import type { Property } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Building, Home, Map, Thermometer, Droplets, Euro, Trash2 } from "lucide-react";
import { useDeleteProperty } from "@/hooks/use-properties";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const [, setLocation] = useLocation();
  const deleteMutation = useDeleteProperty();
  const currentYear = new Date().getFullYear();
  
  // Sanierungs-Check Logic
  const check = useMemo(() => {
    const heatingNeedsRenovation = property.heatingAgeYears > 15;
    const windowsNeedRenovation = (currentYear - property.windowsRenovationYear) > 25;
    
    // Critical state if far beyond the limit
    const heatingCritical = property.heatingAgeYears > 20;
    const windowsCritical = (currentYear - property.windowsRenovationYear) > 30;

    const isCritical = heatingCritical || windowsCritical;
    const isWarning = (heatingNeedsRenovation || windowsNeedRenovation) && !isCritical;
    const isGood = !isCritical && !isWarning;

    return {
      heatingNeedsRenovation,
      windowsNeedRenovation,
      isCritical,
      isWarning,
      isGood,
      messages: [
        ...(heatingNeedsRenovation ? [`Heizung (${property.heatingAgeYears}J)`] : []),
        ...(windowsNeedRenovation ? [`Fenster (${currentYear - property.windowsRenovationYear}J)`] : [])
      ]
    };
  }, [property, currentYear]);

  const Icon = property.type === 'Wohnung' ? Home : 
               property.type === 'Grundstück' ? Map : Building;

  const formattedPrice = new Intl.NumberFormat('de-DE', { 
    style: 'currency', 
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(property.purchasePrice);

  return (
    <Card 
      className="group glass-panel border-white/5 bg-card/40 hover:bg-card/60 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.4)] hover:-translate-y-1 relative overflow-hidden cursor-pointer"
      onClick={() => setLocation(`/properties/${property.id}`)}
      data-testid={`card-property-${property.id}`}
    >
      
      {/* Sanierungs-Check Gradient Border Top */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${
        check.isCritical ? 'bg-gradient-to-r from-red-500 to-rose-600 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 
        check.isWarning ? 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 
        'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
      }`} />

      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-lg text-white group-hover:text-primary transition-colors">
                {property.type}
              </h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                Baujahr {property.buildYear}
              </p>
            </div>
          </div>
          <Badge variant="outline" className={`font-mono text-xs font-bold border-white/10 ${
            property.energyClass.startsWith('A') || property.energyClass.startsWith('B') ? 'text-emerald-400 bg-emerald-400/10' :
            property.energyClass.startsWith('C') || property.energyClass.startsWith('D') ? 'text-amber-400 bg-amber-400/10' :
            'text-red-400 bg-red-400/10'
          }`}>
            Klasse {property.energyClass}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 my-6">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Kaufpreis</p>
            <p className="font-display font-bold text-white text-lg flex items-center gap-1">
              <Euro className="w-4 h-4 text-primary/70" />
              {formattedPrice}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Darlehen</p>
            <p className="font-display font-semibold text-white/80 text-base">
              {new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(property.currentLoan)}
            </p>
          </div>
        </div>

        {/* Sanierungs-Check Area */}
        <div className={`rounded-xl p-3 border border-white/5 backdrop-blur-sm flex items-start gap-3 ${
          check.isCritical ? 'bg-red-500/5' : 
          check.isWarning ? 'bg-amber-500/5' : 
          'bg-emerald-500/5'
        }`}>
          {check.isGood ? (
            <div className="flex items-center gap-2 text-emerald-400 w-full">
              <Thermometer className="w-4 h-4" />
              <span className="text-sm font-medium">Komponenten in gutem Zustand</span>
            </div>
          ) : (
            <>
              <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${check.isCritical ? 'text-red-400' : 'text-amber-400'}`} />
              <div className="flex-1">
                <p className={`text-sm font-semibold ${check.isCritical ? 'text-red-400' : 'text-amber-400'}`}>
                  Sanierungsbedarf
                </p>
                <p className="text-xs text-white/60 mt-1">
                  {check.messages.join(' • ')}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-white/5 flex justify-end">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => {
              if (confirm('Möchten Sie diese Immobilie wirklich löschen?')) {
                deleteMutation.mutate(property.id);
              }
            }}
            disabled={deleteMutation.isPending}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 px-2"
            data-testid={`button-delete-${property.id}`}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Löschen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
