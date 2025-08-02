import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { ChevronLeft, ExternalLink, Check, MessageCircle, BookOpen, User } from "lucide-react";
import { useState, useEffect } from "react";
import { apiService } from "../services/api";

interface ReadingScreenProps {
  onBack: () => void;
  onGoToComments: (day: number, title: string) => void;
  onEditProfile: () => void;
}

interface GroupData {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  readings: Record<string, any>;
}

interface ProgressData {
  user_id: string;
  group_id: string;
  completed_days: number[];
  joined_at: string;
}

export function ReadingScreen({ onBack, onGoToComments, onEditProfile }: ReadingScreenProps) {
  const [selectedDay, setSelectedDay] = useState(1);
  const [groupData, setGroupData] = useState<GroupData | null>(null);
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const days = Array.from({ length: 21 }, (_, i) => i + 1);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [group, progress] = await Promise.all([
        apiService.getDefaultGroup(),
        apiService.getUserProgress('default')
      ]);
      
      setGroupData(group);
      setProgressData(progress);
    } catch (err: any) {
      console.error('Failed to load data:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsRead = async () => {
    try {
      const updatedProgress = await apiService.markDayComplete('default', selectedDay);
      setProgressData(updatedProgress);
    } catch (err: any) {
      console.error('Failed to mark day as complete:', err);
      setError(`Erro ao marcar como lido: ${err.message}`);
    }
  };

  const handleGoToComments = () => {
    const currentReading = groupData?.readings?.[selectedDay.toString()];
    onGoToComments(selectedDay, currentReading?.title || `Dia ${selectedDay}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={loadData}>Tentar Novamente</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!groupData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Dados não encontrados</p>
      </div>
    );
  }

  const currentReading = groupData.readings?.[selectedDay.toString()] || {
    title: `Dia ${selectedDay}`,
    text: 'Conteúdo em carregamento...',
    reflection: 'Reflexão em carregamento...',
    link: '#'
  };

  const completedDays = new Set(progressData?.completed_days || []);
  const progressPercentage = (completedDays.size / groupData.duration) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <div className="max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold flex-1">{groupData.title}</h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEditProfile}
              className="p-1 ml-2"
            >
              <User className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Header Image */}
          <div className="w-full h-32 rounded-lg overflow-hidden">
            <ImageWithFallback
              src={groupData.image}
              alt={groupData.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Days Carousel */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Escolha o dia</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day) => {
              const isCompleted = completedDays.has(day);
              const isSelected = selectedDay === day;
              
              return (
                <Button
                  key={day}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedDay(day)}
                  className={`min-w-[40px] h-10 rounded-full relative ${
                    isSelected 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-background hover:bg-accent"
                  }`}
                >
                  {isCompleted && !isSelected && (
                    <Check className="h-4 w-4 text-green-600 absolute -top-1 -right-1 bg-background rounded-full p-0.5" />
                  )}
                  {day}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Reading Content */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="text-center mb-4">
              <span className="text-sm text-primary font-medium">DIA {selectedDay}</span>
              <h2 className="text-lg font-semibold mt-1">{currentReading.title}</h2>
            </div>
            
            <div className="space-y-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-foreground leading-relaxed italic">
                  "{currentReading.text}"
                </p>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Reflexão do Dia</h4>
                <p className="text-muted-foreground leading-relaxed">
                  {currentReading.reflection}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3 mb-6">
          {/* Open Link Button */}
          <Button
            onClick={() => window.open(currentReading.link, '_blank')}
            className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg flex items-center justify-center gap-2"
          >
            Abrir na Bíblia Online
            <ExternalLink className="h-4 w-4" />
          </Button>

          {/* Action Buttons Row */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleMarkAsRead}
              disabled={completedDays.has(selectedDay)}
              variant={completedDays.has(selectedDay) ? "secondary" : "outline"}
              className="py-3 flex items-center justify-center gap-2"
            >
              {completedDays.has(selectedDay) ? (
                <>
                  <Check className="h-4 w-4" />
                  Lido
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  Marcar como Lido
                </>
              )}
            </Button>

            <Button
              onClick={handleGoToComments}
              variant="outline"
              className="py-3 flex items-center justify-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Conversar
            </Button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Progress */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Progresso: {completedDays.size} de {groupData.duration} dias concluídos
          </p>
          <div className="w-full bg-muted rounded-full h-2 mt-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {Math.round(progressPercentage)}% completo
          </p>
        </div>
      </div>
    </div>
  );
}