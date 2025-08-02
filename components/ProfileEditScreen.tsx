import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ChevronLeft, User, Mail, Save, Camera } from "lucide-react";
import { apiService } from "../services/api";

interface ProfileEditScreenProps {
  onBack: () => void;
  onProfileUpdated?: () => void;
}

interface UserProfile {
  id: string;
  email: string;
  name: string;
  created_at: string;
  groups: string[];
}

export function ProfileEditScreen({ onBack, onProfileUpdated }: ProfileEditScreenProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const profileData = await apiService.getUserProfile();
      setProfile(profileData);
      setName(profileData.name);
      setEmail(profileData.email);
    } catch (err: any) {
      setError("Erro ao carregar perfil: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      await apiService.updateUserProfile(name, email);
      setSuccess("Perfil atualizado com sucesso!");
      
      // Update local profile data
      if (profile) {
        setProfile({ ...profile, name, email });
      }

      if (onProfileUpdated) {
        onProfileUpdated();
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Erro ao atualizar perfil");
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 pt-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="p-1"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Editar Perfil</h1>
        </div>

        <Card>
          <CardHeader className="text-center">
            <div className="relative mx-auto mb-4">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="text-lg font-medium">
                  {profile ? getInitials(profile.name) : "U"}
                </AvatarFallback>
              </Avatar>
              <Button
                size="sm"
                variant="secondary"
                className="absolute -bottom-1 -right-1 rounded-full w-8 h-8 p-0"
                disabled
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            <CardTitle>Meu Perfil</CardTitle>
            <p className="text-sm text-muted-foreground">
              Atualize suas informações pessoais
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isSaving}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isSaving}
                    className="pl-10"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Alterar o email pode exigir verificação adicional
                </p>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              {success && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isSaving || (!name.trim() || !email.trim())}
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-background mr-2" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Profile Info */}
        {profile && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Informações da Conta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Conta criada em:</span>
                <span className="text-sm font-medium">
                  {new Date(profile.created_at).toLocaleDateString('pt-BR')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Grupos participando:</span>
                <span className="text-sm font-medium">
                  {profile.groups.length} grupo{profile.groups.length !== 1 ? 's' : ''}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Logout Button */}
        <Button 
          variant="outline" 
          className="w-full mt-6"
          onClick={async () => {
            try {
              await apiService.signOut();
              onBack(); // This should trigger navigation back to invitation screen
            } catch (error) {
              console.error('Logout error:', error);
            }
          }}
        >
          Sair da Conta
        </Button>
      </div>
    </div>
  );
}