import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateProperty } from "@/hooks/use-properties";
import { PropertyInput } from "@shared/routes";
import { ChevronRight, ChevronLeft, Save, Building, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STEPS = [
  { id: 1, title: "Immobilien-Typ", desc: "Art des Objekts" },
  { id: 2, title: "Basisdaten", desc: "Baujahr & Grundlegendes" },
  { id: 3, title: "Technik", desc: "Zustand & Energie" },
  { id: 4, title: "Finanzen", desc: "Kaufpreis & Darlehen" },
];

export default function AddProperty() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createMutation = useCreateProperty();
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<PropertyInput>>({
    type: "Wohnung",
    energyClass: "B",
    buildYear: new Date().getFullYear() - 20,
    heatingAgeYears: 5,
    windowsRenovationYear: new Date().getFullYear() - 5,
    purchasePrice: 250000,
    currentLoan: 150000
  });

  const handleNext = () => setStep(s => Math.min(STEPS.length, s + 1));
  const handleBack = () => setStep(s => Math.max(1, s - 1));

  const handleSubmit = async () => {
    try {
      await createMutation.mutateAsync(formData as PropertyInput);
      toast({
        title: "Erfolgreich hinzugefügt",
        description: "Die Immobilie wurde in Ihr Portfolio aufgenommen.",
      });
      setLocation("/");
    } catch (error: any) {
      toast({
        title: "Fehler",
        description: error.message || "Es ist ein Fehler aufgetreten.",
        variant: "destructive",
      });
    }
  };

  const slideVariants = {
    initial: { opacity: 0, x: 20 },
    enter: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto mt-8 relative">
        
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/10 rounded-full blur-[100px] pointer-events-none -z-10" />

        <div className="glass-panel bg-card/60 border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
          {/* Header & Progress */}
          <div className="p-8 border-b border-white/5 bg-white/[0.02]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                <Building className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-white tracking-tight">Neues Objekt erfassen</h1>
                <p className="text-muted-foreground text-sm">Fügen Sie eine Immobilie zum Monitoring hinzu.</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative">
              <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-white/5 border border-white/10">
                <motion.div 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: `${(step / STEPS.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                />
              </div>
              <div className="flex justify-between text-xs font-medium text-muted-foreground px-1">
                {STEPS.map(s => (
                  <span key={s.id} className={s.id === step ? "text-primary font-bold" : s.id < step ? "text-white" : ""}>
                    {s.id}. {s.title}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="p-8 min-h-[360px] relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                variants={slideVariants}
                initial="initial"
                animate="enter"
                exit="exit"
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="w-full"
              >
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-display font-semibold text-white mb-1">Um welchen Typ handelt es sich?</h2>
                      <p className="text-sm text-muted-foreground mb-6">Wählen Sie die korrekte Anlageklasse.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      {['Wohnung', 'Grundstück', 'Mehrfamilienhaus', 'Haus'].map((type) => (
                        <div 
                          key={type}
                          onClick={() => setFormData({ ...formData, type })}
                          className={`cursor-pointer p-4 rounded-xl border-2 transition-all duration-200 ${
                            formData.type === type 
                              ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(79,70,229,0.2)]' 
                              : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${formData.type === type ? 'border-primary' : 'border-white/30'}`}>
                              {formData.type === type && <div className="w-2 h-2 rounded-full bg-primary" />}
                            </div>
                            <span className="font-medium text-white">{type}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-display font-semibold text-white mb-1">Basisdaten</h2>
                      <p className="text-sm text-muted-foreground mb-6">In welchem Jahr wurde die Immobilie erbaut?</p>
                    </div>
                    <div className="space-y-4 max-w-sm">
                      <div className="space-y-2">
                        <Label htmlFor="buildYear" className="text-white">Baujahr</Label>
                        <Input 
                          id="buildYear" 
                          type="number"
                          className="bg-background border-white/10 h-12 text-lg focus-visible:ring-primary focus-visible:ring-offset-background"
                          value={formData.buildYear || ""}
                          onChange={(e) => setFormData({ ...formData, buildYear: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-display font-semibold text-white mb-1">Technische Details</h2>
                      <p className="text-sm text-muted-foreground mb-6">Diese Daten sind für den Sanierungs-Check relevant.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="heating" className="text-white">Alter der Heizung (Jahre)</Label>
                        <Input 
                          id="heating" 
                          type="number"
                          className="bg-background border-white/10 h-12 text-lg focus-visible:ring-primary focus-visible:ring-offset-background"
                          value={formData.heatingAgeYears || ""}
                          onChange={(e) => setFormData({ ...formData, heatingAgeYears: Number(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="windows" className="text-white">Letzte Fenstersanierung (Jahr)</Label>
                        <Input 
                          id="windows" 
                          type="number"
                          className="bg-background border-white/10 h-12 text-lg focus-visible:ring-primary focus-visible:ring-offset-background"
                          value={formData.windowsRenovationYear || ""}
                          onChange={(e) => setFormData({ ...formData, windowsRenovationYear: Number(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="energy" className="text-white">Energieeffizienzklasse</Label>
                        <Select 
                          value={formData.energyClass} 
                          onValueChange={(val) => setFormData({ ...formData, energyClass: val })}
                        >
                          <SelectTrigger id="energy" className="bg-background border-white/10 h-12 text-lg text-white">
                            <SelectValue placeholder="Wählen..." />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-white/10 text-white">
                            {['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map(cls => (
                              <SelectItem key={cls} value={cls} className="hover:bg-white/10">Klasse {cls}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl font-display font-semibold text-white mb-1">Finanzielle Eckdaten</h2>
                      <p className="text-sm text-muted-foreground mb-6">Geben Sie die Investitionskosten ein.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="price" className="text-white">Kaufpreis (€)</Label>
                        <Input 
                          id="price" 
                          type="number"
                          className="bg-background border-white/10 h-12 text-lg focus-visible:ring-primary font-mono"
                          value={formData.purchasePrice || ""}
                          onChange={(e) => setFormData({ ...formData, purchasePrice: Number(e.target.value) })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="loan" className="text-white">Aktuelles Darlehen (€)</Label>
                        <Input 
                          id="loan" 
                          type="number"
                          className="bg-background border-white/10 h-12 text-lg focus-visible:ring-primary font-mono"
                          value={formData.currentLoan || ""}
                          onChange={(e) => setFormData({ ...formData, currentLoan: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t border-white/5 bg-background/50 flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 1}
              className="border-white/10 bg-transparent text-white hover:bg-white/5"
            >
              <ChevronLeft className="w-4 h-4 mr-2" /> Zurück
            </Button>
            
            {step < STEPS.length ? (
              <Button onClick={handleNext} className="bg-primary hover:bg-primary/90 text-white px-8">
                Weiter <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={createMutation.isPending}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/20 px-8"
              >
                {createMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Speichern
              </Button>
            )}
          </div>
        </div>

      </div>
    </Layout>
  );
}
