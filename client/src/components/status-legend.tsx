import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export function StatusLegend() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-sm text-muted-foreground hover:text-foreground underline"
        data-testid="button-legend"
      >
        Was bedeuten die Status?
      </button>

      {isOpen && (
        <Card className="absolute top-8 right-0 w-80 z-50 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Status-Erklärung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Gut</p>
                  <p className="text-sm text-muted-foreground">
                    Komponente wurde in den letzten 15 Jahren installiert/renoviert
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Warnung</p>
                  <p className="text-sm text-muted-foreground">
                    Heizung: älter als 15 Jahre | Fenster: älter als 25 Jahre | Andere: älter als 15 Jahre
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Kritisch</p>
                  <p className="text-sm text-muted-foreground">
                    Heizung: älter als 20 Jahre | Fenster: älter als 30 Jahre | Andere: älter als 20 Jahre
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
