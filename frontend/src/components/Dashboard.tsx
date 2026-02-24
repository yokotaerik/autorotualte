import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Upload, Play, Check, X, Save, Download } from 'lucide-react';
import { AnnotationCanvas } from './AnnotationCanvas';

export default function Dashboard() {
  const [modelLoaded, setModelLoaded] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confidence, setConfidence] = useState([0.25]);
  const [annotations, setAnnotations] = useState<any[]>([]);
  const [annotationType, setAnnotationType] = useState<"classification" | "detection" | "segmentation">("detection");
  const [loading, setLoading] = useState(false);
  const [currentImagePreview, setCurrentImagePreview] = useState<string>("");

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    
    const res = await fetch('http://localhost:8000/upload-model', {
      method: 'POST',
      body: formData,
    });
    if (res.ok) setModelLoaded(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    setImages(files);
    if (files[0]) setCurrentImagePreview(URL.createObjectURL(files[0]));
  };

  const runDetection = async () => {
    if (!images[currentIndex]) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', images[currentIndex]);
    formData.append('confidence', confidence[0].toString());

    try {
      const res = await fetch('http://localhost:8000/detect', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setAnnotations(data.annotations);
      setAnnotationType(data.type);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const saveAnnotations = async () => {
    if (!images[currentIndex]) return;
    const formData = new FormData();
    formData.append('filename', images[currentIndex].name);
    formData.append('annotations', JSON.stringify(annotations));

    const res = await fetch('http://localhost:8000/save-annotations', {
      method: 'POST',
      body: formData,
    });
    if (res.ok) {
      alert(`Labels salvas para ${images[currentIndex].name}`);
    }
  };

  const exportDataset = async () => {
    const res = await fetch('http://localhost:8000/export');
    if (res.ok) {
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = "dataset_export.zip";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } else {
      alert("Nada para exportar. Salve as labels primeiro.");
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <header className="mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Detection MVP 🏗️</h1>
        <div className="flex gap-2">
          <Badge variant={modelLoaded ? "default" : "secondary"}>
            {modelLoaded ? "Modelo Pronto" : "Sem Modelo"}
          </Badge>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Controles Laterais */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Configurações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Modelo (.pt)</label>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="w-full relative overflow-hidden">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload .pt
                  <input 
                    type="file" 
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                    accept=".pt"
                    onChange={handleModelUpload}
                  />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Pasta de Imagens</label>
              <Button variant="outline" className="w-full relative overflow-hidden">
                <Upload className="w-4 h-4 mr-2" />
                Upload Imagens
                <input 
                  type="file" 
                  multiple 
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                  onChange={handleImageUpload}
                />
              </Button>
              <p className="text-[10px] text-muted-foreground">{images.length} imagens carregadas</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <label className="text-sm font-medium">Confiança</label>
                <span className="text-sm text-muted-foreground">{Math.round(confidence[0] * 100)}%</span>
              </div>
              <Slider 
                value={confidence} 
                onValueChange={setConfidence} 
                max={1} 
                step={0.01} 
                min={0}
              />
            </div>

            <Button 
              className="w-full" 
              disabled={!modelLoaded || images.length === 0 || loading}
              onClick={runDetection}
            >
              {loading ? "Rodando..." : "Rodar Detecção"}
              <Play className="w-4 h-4 ml-2 fill-current" />
            </Button>
          </CardContent>
        </Card>

        {/* Visualização Central */}
        <div className="md:col-span-2 space-y-4">
          <div className="relative group">
            <AnnotationCanvas 
              imageUrl={currentImagePreview} 
              annotations={annotations} 
              type={annotationType}
            />
            {loading && (
              <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center rounded-lg">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm font-medium">Processando imagem...</p>
                </div>
              </div>
            )}
          </div>
          
          {annotations.length > 0 ? (
            <div className="flex justify-between gap-4 p-4 bg-white rounded-lg border shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setAnnotations([])} className="hover:bg-destructive/10">
                  <X className="w-4 h-4 mr-2" /> Rejeitar Tudo
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-green-600 hover:bg-green-50"
                  onClick={() => alert("Todas as detecções foram marcadas como revisadas!")}
                >
                  <Check className="w-4 h-4 mr-2" /> Aceitar Tudo
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button size="sm" onClick={saveAnnotations} className="bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" /> Salvar Labels
                </Button>
                <Button size="sm" variant="secondary" onClick={exportDataset}>
                  <Download className="w-4 h-4 mr-2" /> Exportar Dataset
                </Button>
              </div>
            </div>
          ) : (
            <div className="h-20 flex items-center justify-center border-2 border-dashed rounded-lg text-muted-foreground text-sm">
              {images.length > 0 ? "Clique em 'Rodar Detecção' para ver os resultados" : "Carregue imagens para começar"}
            </div>
          )}

          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Lista de Imagens</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-32">
                <div className="p-4 grid grid-cols-4 gap-2">
                  {images.map((img, i) => (
                    <div 
                      key={i} 
                      className={`h-12 bg-muted rounded border cursor-pointer hover:border-primary transition-colors ${i === currentIndex ? 'border-primary ring-2 ring-primary/20' : ''}`}
                      onClick={() => {
                        setCurrentIndex(i);
                        setCurrentImagePreview(URL.createObjectURL(img));
                        setAnnotations([]);
                      }}
                    />
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
