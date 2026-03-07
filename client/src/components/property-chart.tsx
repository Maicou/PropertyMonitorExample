import { useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import type { Property } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PropertyChartProps {
  properties: Property[];
}

const COLORS = ['#4F46E5', '#38BDF8', '#10B981', '#F43F5E'];

export function PropertyChart({ properties }: PropertyChartProps) {
  const data = useMemo(() => {
    const counts: Record<string, number> = {};
    properties.forEach(p => {
      counts[p.type] = (counts[p.type] || 0) + 1;
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [properties]);

  if (properties.length === 0) {
    return (
      <Card className="glass-panel border-white/5 bg-card/40 col-span-1 md:col-span-2 lg:col-span-1 h-full min-h-[350px] flex items-center justify-center">
        <p className="text-muted-foreground font-medium">Keine Daten verfügbar</p>
      </Card>
    );
  }

  return (
    <Card className="glass-panel border-white/5 bg-card/40 col-span-1 md:col-span-2 lg:col-span-1 shadow-2xl relative overflow-hidden group">
      {/* Decorative gradient blob */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
      
      <CardHeader>
        <CardTitle className="font-display text-lg">Portfolio Verteilung</CardTitle>
      </CardHeader>
      <CardContent className="h-[280px] w-full pb-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="45%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => [`${value} Objekte`, 'Anzahl']}
              contentStyle={{ backgroundColor: '#0B0F19', borderColor: '#1F2937', borderRadius: '8px' }}
              itemStyle={{ color: '#F8FAFC' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', color: '#9CA3AF' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
