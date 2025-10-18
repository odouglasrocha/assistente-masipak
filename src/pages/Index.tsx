import { useState, useEffect, useRef } from "react";
import { Bot, Wrench, MessageCircle, Plus, Camera, Upload, Trash2 } from "lucide-react";
import masipakLogo from "@/assets/masipak-logo.svg";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useMachines, useComponents } from "@/hooks/useMachines";
import { useDiagnosticSessions, useCreateSession } from "@/hooks/useDiagnostic";
import { ChatInterface } from "@/components/ChatInterface";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const Index = () => {
  const [loading, setLoading] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState<string>("");
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("diagnostics");
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { data: machines = [] } = useMachines();
  const { data: sessions = [], isLoading: sessionsLoading } = useDiagnosticSessions();
  const { data: components = [] } = useComponents(selectedMachine);
  const createSession = useCreateSession();

  const handleClearHistory = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('clear-user-history');
      
      if (error) throw error;
      if (!data.success) throw new Error(data.error);
      
      toast.success(data.message);
      window.location.reload();
    } catch (error: any) {
      toast.error("Erro ao limpar histórico: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageAnalysis = async (file: File) => {
    setIsAnalyzingImage(true);
    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = async () => {
        const base64Image = reader.result as string;
        
        const { data, error } = await supabase.functions.invoke('analyze-component-image', {
          body: { imageBase64: base64Image }
        });

        if (error) throw error;
        if (!data.success) throw new Error(data.error);

        const componentName = data.component;
        const title = `Problema no componente: ${componentName}`;
        
        toast.success(`Componente identificado: ${componentName}`);
        setShowImageDialog(false);
        
        // Usar VS_300 como padrão se não houver máquina selecionada
        const machineModel = selectedMachine || "VS_300";
        
        // Criar sessão automaticamente
        const result = await createSession.mutateAsync({
          machineModel,
          title,
        });

        if (result) {
          setActiveSession(result.id);
        }
      };
    } catch (error: any) {
      toast.error("Erro ao analisar imagem: " + error.message);
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImageAnalysis(file);
    }
  };

  const handleCreateSession = async () => {
    if (!selectedMachine || !newSessionTitle.trim()) {
      toast.error("Selecione uma máquina e dê um título");
      return;
    }

    const result = await createSession.mutateAsync({
      machineModel: selectedMachine,
      title: newSessionTitle,
    });

    if (result) {
      setActiveSession(result.id);
      setNewSessionTitle("");
    }
  };

  if (sessionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (activeSession) {
    const session = sessions.find(s => s.id === activeSession);
    return (
      <ChatInterface
        sessionId={activeSession}
        machineModel={session?.machine_model || ""}
        sessionTitle={session?.title || ""}
        onClose={() => setActiveSession(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={masipakLogo} alt="Masipak" className="w-16 h-16" />
              <div>
                <h1 className="text-xl font-bold">Assistente Masipak</h1>
                <p className="text-sm text-muted-foreground">Sistema de Diagnóstico Inteligente</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleClearHistory} 
              className="gap-2"
              disabled={loading || sessions.length === 0}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Limpar Histórico
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Wel Come Banner */}
        <div className="mb-8 p-6 rounded-xl gradient-card border shadow-md">
          <h2 className="text-2xl font-bold mb-2">Bem-vindo ao Sistema de Diagnóstico 🤖</h2>
          <p className="text-muted-foreground mb-4">
            IA especializada em máquinas Masipak VS 300/240. Inicie uma nova sessão para resolver problemas técnicos.
          </p>
          
          <div className="flex gap-3">
            <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Camera className="w-4 h-4" />
                  Analisar Imagem
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Analisar Componente por Imagem</DialogTitle>
                  <DialogDescription>
                    Tire uma foto ou faça upload de uma imagem do componente com problema
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      variant="outline"
                      className="h-32 flex flex-col gap-2"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={isAnalyzingImage}
                    >
                      <Camera className="w-8 h-8" />
                      <span>Tirar Foto</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-32 flex flex-col gap-2"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isAnalyzingImage}
                    >
                      <Upload className="w-8 h-8" />
                      <span>Upload</span>
                    </Button>
                  </div>
                  {isAnalyzingImage && (
                    <div className="text-center text-sm text-muted-foreground">
                      Analisando imagem com IA...
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Nova Sessão de Diagnóstico
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Iniciar Diagnóstico</DialogTitle>
                  <DialogDescription>
                    Selecione o modelo da máquina e descreva o problema
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="machine">Modelo da Máquina</Label>
                    <Select value={selectedMachine} onValueChange={setSelectedMachine}>
                      <SelectTrigger id="machine">
                        <SelectValue placeholder="Selecione o modelo" />
                      </SelectTrigger>
                      <SelectContent>
                        {machines.map((machine) => (
                          <SelectItem key={machine.id} value={machine.model}>
                            {machine.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Título do Problema</Label>
                    <Input
                      id="title"
                      placeholder="Ex: Correia patinando..."
                      value={newSessionTitle}
                      onChange={(e) => setNewSessionTitle(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateSession} disabled={!selectedMachine || !newSessionTitle.trim()}>
                    Iniciar Diagnóstico
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
            <TabsTrigger value="diagnostics">Sessões</TabsTrigger>
            <TabsTrigger value="components">Componentes</TabsTrigger>
          </TabsList>

          <TabsContent value="diagnostics" className="space-y-6">
            <h3 className="text-lg font-semibold">Histórico de Diagnósticos</h3>
            {sessions.length === 0 ? (
              <Card className="p-8 text-center">
                <MessageCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Nenhuma sessão iniciada ainda. Clique em "Nova Sessão" para começar.
                </p>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {sessions.map((session) => (
                  <Card 
                    key={session.id} 
                    className="cursor-pointer transition-smooth hover:shadow-md hover:-translate-y-1"
                    onClick={() => setActiveSession(session.id)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{session.title}</CardTitle>
                        <Badge variant={session.resolved ? "default" : "secondary"}>
                          {session.resolved ? "Resolvido" : "Em Andamento"}
                        </Badge>
                      </div>
                      <CardDescription>
                        {session.machine_model === "VS_300" ? "Masipak VS 300" : "Masipak VS 240"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {new Date(session.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="components" className="space-y-6">
            <div className="space-y-4">
              <Select value={selectedMachine} onValueChange={setSelectedMachine}>
                <SelectTrigger className="w-full md:w-64">
                  <SelectValue placeholder="Selecione uma máquina" />
                </SelectTrigger>
                <SelectContent>
                  {machines.map((machine) => (
                    <SelectItem key={machine.id} value={machine.model}>
                      {machine.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {components.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {components.map((component) => (
                    <Card key={component.id}>
                      <CardHeader>
                        <div className="flex items-start gap-2">
                          <Wrench className="w-5 h-5 text-primary mt-1" />
                          <div>
                            <CardTitle className="text-base">{component.name}</CardTitle>
                            <CardDescription>{component.type}</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-sm text-muted-foreground">{component.description}</p>
                        {component.part_number && (
                          <p className="text-xs font-mono text-muted-foreground">
                            P/N: {component.part_number}
                          </p>
                        )}
                        {component.maintenance_interval_hours && (
                          <Badge variant="outline" className="text-xs">
                            Manutenção: {component.maintenance_interval_hours}h
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Selecione uma máquina para ver componentes
                  </p>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
