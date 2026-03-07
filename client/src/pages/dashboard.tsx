import { useProperties } from "@/hooks/use-properties";
import { Layout } from "@/components/layout";
import { PropertyCard } from "@/components/property-card";
import { PropertyChart } from "@/components/property-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Building, TrendingUp, AlertTriangle, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useMemo } from "react";

export default function Dashboard() {
  const { data: properties, isLoading } = useProperties();

  const metrics = useMemo(() => {
    if (!properties) return { totalValue: 0, totalLoan: 0, renovationNeeds: 0 };
    
    const currentYear = new Date().getFullYear();
    let totalValue = 0;
    let totalLoan = 0;
    let renovationNeeds = 0;

    properties.forEach(p => {
      totalValue += p.purchasePrice;
      totalLoan += p.currentLoan;
      if (p.heatingAgeYears > 15 || (currentYear - p.windowsRenovationYear) > 25) {
        renovationNeeds++;
      }
    });

    return { totalValue, totalLoan, renovationNeeds };
  }, [properties]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

  return (
    <Layout>
      <div className="space-y-8">
        
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-display font-bold text-white tracking-tight">Portfolio Übersicht</h1>
          <p className="text-muted-foreground">Analysieren Sie den Zustand und Wert Ihrer Immobilien.</p>
        </div>

        {/* Top Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Total Assets" 
            value={properties?.length.toString() || "0"} 
            icon={<Building className="w-5 h-5 text-primary" />} 
            isLoading={isLoading}
          />
          <MetricCard 
            title="Portfolio Wert" 
            value={formatCurrency(metrics.totalValue)} 
            icon={<TrendingUp className="w-5 h-5 text-emerald-400" />} 
            isLoading={isLoading}
          />
          <MetricCard 
            title="Restschuld" 
            value={formatCurrency(metrics.totalLoan)} 
            icon={<ArrowUpRight className="w-5 h-5 text-rose-400" />} 
            isLoading={isLoading}
          />
          <MetricCard 
            title="Sanierungsbedarf" 
            value={metrics.renovationNeeds.toString()} 
            subtitle="Objekte mit Warnung"
            icon={<AlertTriangle className="w-5 h-5 text-amber-400" />} 
            isLoading={isLoading}
            highlight={metrics.renovationNeeds > 0}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Chart Section */}
          <div className="lg:col-span-1 lg:sticky lg:top-28">
            {isLoading ? (
              <Skeleton className="w-full h-[350px] rounded-2xl bg-white/5" />
            ) : (
              <PropertyChart properties={properties || []} />
            )}
          </div>

          {/* Properties Grid */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-display font-semibold mb-4 text-white">Ihre Objekte</h2>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <Skeleton key={i} className="w-full h-[280px] rounded-2xl bg-white/5" />
                ))}
              </div>
            ) : properties?.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 border border-dashed border-white/10 rounded-2xl bg-white/5 text-center px-4">
                <Building className="w-12 h-12 text-white/20 mb-4" />
                <h3 className="text-lg font-medium text-white mb-1">Keine Immobilien gefunden</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Fügen Sie Ihre erste Immobilie hinzu, um Ihr Portfolio aufzubauen.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {properties?.map(property => (
                  <PropertyCard key={property.id} property={property} />
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </Layout>
  );
}

function MetricCard({ title, value, subtitle, icon, isLoading, highlight }: any) {
  if (isLoading) return <Skeleton className="h-[120px] rounded-2xl bg-white/5" />;
  
  return (
    <Card className={`glass-panel border-white/5 overflow-hidden relative ${highlight ? 'bg-amber-500/5 border-amber-500/20' : 'bg-card/40'}`}>
      <CardContent className="p-6 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 rounded-lg bg-white/5 backdrop-blur-md border border-white/5 shadow-inner">
            {icon}
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-display font-bold text-white tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
