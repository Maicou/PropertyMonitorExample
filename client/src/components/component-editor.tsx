import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface ComponentEditorProps {
  label: string;
  installYear?: number;
  nextServiceYear?: number;
  status: 'unknown' | 'good' | 'warning' | 'critical';
  daysUntilService: number | null;
  editing: boolean;
  onUpdate: (installYear: number, nextServiceYear: number) => void;
  isLoading: boolean;
}

export function ComponentEditor({
  label,
  installYear,
  nextServiceYear,
  status,
  daysUntilService,
  editing,
  onUpdate,
  isLoading,
}: ComponentEditorProps) {
  const [localInstallYear, setLocalInstallYear] = useState(installYear || new Date().getFullYear());
  const [localNextServiceYear, setLocalNextServiceYear] = useState(nextServiceYear || new Date().getFullYear() + 10);

  const getStatusIcon = () => {
    if (status === 'critical') return <AlertCircle className="w-5 h-5 text-destructive" />;
    if (status === 'warning') return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    if (status === 'good') return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    return null;
  };

  const getStatusBadge = () => {
    if (status === 'critical') return <Badge variant="destructive">Kritisch</Badge>;
    if (status === 'warning') return <Badge className="bg-yellow-500 text-black">Warnung</Badge>;
    if (status === 'good') return <Badge className="bg-green-500">Gut</Badge>;
    return <Badge variant="secondary">Unbekannt</Badge>;
  };

  const handleSave = () => {
    onUpdate(localInstallYear, localNextServiceYear);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          {getStatusIcon()}
          {label}
        </CardTitle>
        {getStatusBadge()}
      </CardHeader>
      <CardContent className="space-y-4">
        {editing ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground">Installationsjahr</label>
                <Input
                  type="number"
                  value={localInstallYear}
                  onChange={(e) => setLocalInstallYear(Number(e.target.value))}
                  data-testid={`input-${label.toLowerCase()}-install`}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Nächste Wartung (Jahr)</label>
                <Input
                  type="number"
                  value={localNextServiceYear}
                  onChange={(e) => setLocalNextServiceYear(Number(e.target.value))}
                  data-testid={`input-${label.toLowerCase()}-service`}
                />
              </div>
            </div>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="w-full"
              data-testid={`button-save-${label.toLowerCase()}`}
            >
              {isLoading ? 'Speichert...' : 'Speichern'}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Installiert</p>
              <p className="font-semibold">{installYear || '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Nächste Wartung</p>
              <p className="font-semibold">{nextServiceYear || '—'}</p>
            </div>
            {daysUntilService !== null && (
              <div className="col-span-2">
                <p className="text-muted-foreground">Tage bis Wartung</p>
                <p className={`font-semibold ${daysUntilService < 0 ? 'text-destructive' : ''}`}>
                  {daysUntilService < 0 
                    ? `${Math.abs(daysUntilService)} Tage überfällig`
                    : `${daysUntilService} Tage`
                  }
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
