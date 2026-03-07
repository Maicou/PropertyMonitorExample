import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useCreateDocument, useDeleteDocument } from "@/hooks/use-documents";
import { Upload, Trash2, FileText } from "lucide-react";
import { useRef, useState } from "react";
import type { Document } from "@shared/schema";

interface DocumentManagerProps {
  propertyId: number;
  documents: Document[];
}

export function DocumentManager({ propertyId, documents }: DocumentManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState('sonstiges');
  const { mutate: createDocument, isPending: isCreating } = useCreateDocument(propertyId);
  const { mutate: deleteDocument } = useDeleteDocument(propertyId);

  const handleFileSelect = async (file: File) => {
    if (!file) return;

    const storagePath = `properties/${propertyId}/${Date.now()}_${file.name}`;
    
    createDocument({
      filename: file.name,
      fileSize: file.size,
      mimeType: file.type,
      category,
      storagePath,
    });

    setCategory('sonstiges');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getCategoryBadge = (cat?: string) => {
    const mapping: Record<string, { label: string; variant: any }> = {
      protokoll: { label: 'Protokoll', variant: 'default' },
      rechnung: { label: 'Rechnung', variant: 'secondary' },
      verwaltung: { label: 'Verwaltung', variant: 'outline' },
      sonstiges: { label: 'Sonstiges', variant: 'ghost' },
    };
    const item = mapping[cat || 'sonstiges'];
    return <Badge variant={item.variant}>{item.label}</Badge>;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-4">
      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Dokument hochladen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="text-sm text-muted-foreground block mb-2">Kategorie</label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger data-testid="select-doc-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="protokoll">Protokoll (WEG, etc.)</SelectItem>
                  <SelectItem value="rechnung">Rechnung</SelectItem>
                  <SelectItem value="verwaltung">Verwaltung</SelectItem>
                  <SelectItem value="sonstiges">Sonstiges</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                data-testid="input-file"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isCreating}
                className="w-full"
                data-testid="button-upload"
              >
                <Upload className="w-4 h-4 mr-2" />
                {isCreating ? 'Lädt...' : 'Datei wählen'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents List */}
      <Card>
        <CardHeader>
          <CardTitle>Dokumente ({documents.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Noch keine Dokumente</p>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 bg-card border rounded-md hover-elevate"
                  data-testid={`document-item-${doc.id}`}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                    <div className="flex-1 min-w-0">
                      <p className="font-sm truncate">{doc.filename}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(doc.fileSize)} • {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {getCategoryBadge(doc.category)}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteDocument(doc.id)}
                      data-testid={`button-delete-doc-${doc.id}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
