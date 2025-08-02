import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Users, Plus } from "lucide-react";

interface PlanInvitationScreenProps {
  onAcceptInvite: () => void;
  onCreateNewGroup: () => void;
}

export function PlanInvitationScreen({ onAcceptInvite, onCreateNewGroup }: PlanInvitationScreenProps) {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto">
        {/* Header Image */}
        <div className="w-full h-48 mb-6 rounded-lg overflow-hidden">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=400&fit=crop"
            alt="Plano de Leitura Bíblica"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Plano de Leitura: Salmos
          </h1>
          <p className="text-sm text-muted-foreground">
            21 dias de meditação
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 mb-8">
          {/* Accept Invite Button */}
          <Button
            onClick={onAcceptInvite}
            className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2"
          >
            <Users className="h-5 w-5" />
            Aceitar Convite para Ler Junto
          </Button>

          {/* Create New Group Button */}
          <Button
            onClick={onCreateNewGroup}
            variant="outline"
            className="w-full py-3 rounded-lg flex items-center justify-center gap-2"
          >
            <Plus className="h-5 w-5" />
            Começar Novo Grupo de Leitura
          </Button>
        </div>

        {/* Plan Description */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-medium">Sobre este Plano</h3>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              Junte-se a nossa comunidade para uma jornada de 21 dias explorando os Salmos. 
              Cada dia você receberá uma passagem selecionada com reflexões que irão fortalecer 
              sua fé e proporcionar momentos de paz e contemplação.
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center text-sm text-muted-foreground">
                <span className="font-medium mr-2">Duração:</span>
                <span>21 dias</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <span className="font-medium mr-2">Tempo diário:</span>
                <span>5-10 minutos</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <span className="font-medium mr-2">Participantes:</span>
                <span>47 pessoas</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Invitation Info */}
        <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Você foi convidado por:</span>
            <span className="font-medium text-primary">Maria Silva</span>
          </div>
        </div>
      </div>
    </div>
  );
}