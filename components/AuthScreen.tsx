import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ChevronLeft, Mail, Lock, User } from "lucide-react";
import { useState } from "react";
import { apiService } from "../services/api";

interface AuthScreenProps {
  onBack: () => void;
  onAuthSuccess: () => void;
  onForgotPassword: () => void;
}

export function AuthScreen({ onBack, onAuthSuccess, onForgotPassword }: AuthScreenProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'github') => {
    setIsLoading(true);
    setError("");
    
    try {
      await apiService.signInWithProvider(provider);
      // Note: For social login, the user will be redirected and the app will need to handle the callback
      // For now, we'll show a message about completing the OAuth flow
      setError(`Para continuar com ${provider}, complete o processo de autenticação na nova janela que abriu.`);
    } catch (err: any) {
      console.error(`${provider} login error:`, err);
      setError(`Erro no login com ${provider}: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!loginData.email || !loginData.password) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      await apiService.signInWithEmail(loginData.email, loginData.password);
      onAuthSuccess();
    } catch (err: any) {
      console.error('Email login error:', err);
      setError(`Erro no login: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailRegister = async () => {
    if (!registerData.name || !registerData.email || !registerData.password || 
        registerData.password !== registerData.confirmPassword) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      await apiService.signUp(registerData.email, registerData.password, registerData.name);
      onAuthSuccess();
    } catch (err: any) {
      console.error('Email register error:', err);
      setError(`Erro na criação da conta: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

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
            <h1 className="text-xl font-semibold">Entrar ou Criar Conta</h1>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Welcome Message */}
        <div className="text-center mb-6">
          <h2 className="text-lg font-medium mb-2">Bem-vindo ao Devocional</h2>
          <p className="text-sm text-muted-foreground">
            Entre ou crie sua conta para participar da comunidade de leitura bíblica
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Social Login Buttons */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-base font-medium text-center">Login Rápido</h3>
            <p className="text-xs text-muted-foreground text-center">
              Para usar login social, você precisa configurar os provedores no Supabase.
              <br />
              Siga as instruções em: https://supabase.com/docs/guides/auth/social-login/
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              onClick={() => handleSocialLogin('google')}
              disabled={isLoading}
              variant="outline"
              className="w-full py-3 flex items-center justify-center gap-3"
            >
              <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">G</span>
              </div>
              Continuar com Google
            </Button>

            <Button
              onClick={() => handleSocialLogin('facebook')}
              disabled={isLoading}
              variant="outline"
              className="w-full py-3 flex items-center justify-center gap-3"
            >
              <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">f</span>
              </div>
              Continuar com Facebook
            </Button>

            <Button
              onClick={() => handleSocialLogin('github')}
              disabled={isLoading}
              variant="outline"
              className="w-full py-3 flex items-center justify-center gap-3"
            >
              <div className="w-5 h-5 bg-black rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">🐙</span>
              </div>
              Continuar com GitHub
            </Button>
          </CardContent>
        </Card>

        {/* Separator */}
        <div className="flex items-center gap-4 mb-6">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">ou</span>
          <Separator className="flex-1" />
        </div>

        {/* Email Login/Register Tabs */}
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">Entrar</TabsTrigger>
            <TabsTrigger value="register">Criar Conta</TabsTrigger>
          </TabsList>

          {/* Login Tab */}
          <TabsContent value="login">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={loginData.email}
                      onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  onClick={handleEmailLogin}
                  disabled={isLoading || !loginData.email || !loginData.password}
                  className="w-full py-3"
                >
                  {isLoading ? "Entrando..." : "Entrar"}
                </Button>

                <div className="text-center">
                  <Button 
                    variant="link" 
                    className="text-sm p-0"
                    onClick={onForgotPassword}
                  >
                    Esqueci minha senha
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Register Tab */}
          <TabsContent value="register">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="register-name">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Seu nome"
                      value={registerData.name}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="seu@email.com"
                      value={registerData.email}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-password"
                      type="password"
                      placeholder="••••••••"
                      value={registerData.password}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-confirm">Confirmar Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="register-confirm"
                      type="password"
                      placeholder="••••••••"
                      value={registerData.confirmPassword}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      className="pl-10"
                    />
                  </div>
                </div>

                {registerData.password !== registerData.confirmPassword && registerData.confirmPassword && (
                  <p className="text-sm text-destructive">As senhas não coincidem</p>
                )}

                <Button
                  onClick={handleEmailRegister}
                  disabled={isLoading || !registerData.name || !registerData.email || 
                           !registerData.password || registerData.password !== registerData.confirmPassword}
                  className="w-full py-3"
                >
                  {isLoading ? "Criando conta..." : "Criar Conta"}
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  Ao criar uma conta, você concorda com nossos{" "}
                  <Button variant="link" className="text-xs p-0 h-auto">
                    Termos de Uso
                  </Button>{" "}
                  e{" "}
                  <Button variant="link" className="text-xs p-0 h-auto">
                    Política de Privacidade
                  </Button>
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}