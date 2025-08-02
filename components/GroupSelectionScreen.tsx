import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ChevronLeft, Users, Plus, ArrowRight } from "lucide-react";

interface GroupSelectionScreenProps {
  onBack: () => void;
  onJoinGroup: () => void;
  onCreateNewGroup: () => void;
}

export function GroupSelectionScreen({ onBack, onJoinGroup, onCreateNewGroup }: GroupSelectionScreenProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">Escolha sua Jornada</h1>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Welcome Message */}
        <div className="text-center mb-8">
          <h2 className="text-lg font-medium mb-2">Que bom ter você aqui!</h2>
          <p className="text-sm text-muted-foreground">
            Como você gostaria de começar sua jornada de leitura bíblica?
          </p>
        </div>

        {/* Join Existing Group */}
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium">Aceitar Convite</h3>
                <p className="text-sm text-muted-foreground">
                  Junte-se ao grupo existente
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Group Preview */}
            <div className="flex items-center gap-3 p-3 bg-background rounded-lg border">
              <div className="w-12 h-12 rounded-lg overflow-hidden">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"
                  alt="Plano de Leitura"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Plano de Leitura: Salmos</h4>
                <p className="text-sm text-muted-foreground">47 participantes • 21 dias</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Você foi convidado por:</span>
                <span className="font-medium">Maria Silva</span>
              </div>
              
              <div className="text-sm text-muted-foreground">
                • Leituras diárias dos Salmos
                • Reflexões compartilhadas
                • Comunidade ativa e acolhedora
                • Acompanhamento de progresso em grupo
              </div>
            </div>

            <Button
              onClick={onJoinGroup}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
            >
              Aceitar Convite e Participar
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Create New Group */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                <Plus className="h-6 w-6 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium">Criar Novo Grupo</h3>
                <p className="text-sm text-muted-foreground">
                  Comece sua própria jornada
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              • Escolha seu próprio plano de leitura
              • Convide amigos e familiares
              • Defina o ritmo que funciona para você
              • Seja o líder da sua comunidade
            </div>

            <Button
              onClick={onCreateNewGroup}
              variant="outline"
              className="w-full py-3 flex items-center justify-center gap-2"
            >
              Criar Meu Grupo
              <Plus className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        {/* Help Text */}
        <div className="text-center mt-8">
          <p className="text-xs text-muted-foreground">
            Você pode mudar de grupo ou criar outros grupos a qualquer momento nas configurações
          </p>
        </div>
      </div>
    </div>
  );
}