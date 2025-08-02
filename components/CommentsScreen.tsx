import { Button } from "./ui/button";
import { Card, CardContent, CardHeader } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { ChevronLeft, Send, Heart, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { apiService } from "../services/api";

interface CommentsScreenProps {
  onBack: () => void;
  selectedDay: number;
  readingTitle: string;
}

interface Comment {
  id: string;
  author: string;
  authorInitials: string;
  user_id: string;
  text: string;
  timestamp: string;
  likes: number;
  replies: number;
}

export function CommentsScreen({ onBack, selectedDay, readingTitle }: CommentsScreenProps) {
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadComments();
  }, [selectedDay]);

  const loadComments = async () => {
    try {
      setIsLoading(true);
      const commentsData = await apiService.getComments('default', selectedDay);
      
      // Transform timestamps to relative time
      const transformedComments = commentsData.map((comment: any) => ({
        ...comment,
        timestamp: formatTimestamp(comment.timestamp)
      }));
      
      setComments(transformedComments);
    } catch (err: any) {
      console.error('Failed to load comments:', err);
      setError(`Erro ao carregar comentários: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'agora';
    if (diffInMinutes < 60) return `há ${diffInMinutes} min`;
    if (diffInMinutes < 1440) return `há ${Math.floor(diffInMinutes / 60)} h`;
    return `há ${Math.floor(diffInMinutes / 1440)} dias`;
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) return;
    
    try {
      setIsSubmitting(true);
      const comment = await apiService.postComment('default', selectedDay, newComment.trim());
      
      // Add timestamp formatting
      const formattedComment = {
        ...comment,
        timestamp: formatTimestamp(comment.timestamp)
      };
      
      setComments([formattedComment, ...comments]);
      setNewComment("");
    } catch (err: any) {
      console.error('Failed to post comment:', err);
      setError(`Erro ao enviar comentário: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border p-4 sticky top-0 z-10">
        <div className="max-w-md mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="p-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1">
              <h1 className="text-lg font-semibold">Conversas</h1>
              <p className="text-sm text-muted-foreground">
                Dia {selectedDay} • {readingTitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4">
        {/* Write Comment */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-base font-medium">Compartilhe sua reflexão</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="O que Deus falou com você hoje através desta leitura?"
              className="min-h-[100px] resize-none"
            />
            <Button
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || isSubmitting}
              className="w-full flex items-center gap-2"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? "Enviando..." : "Compartilhar Reflexão"}
            </Button>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive">{error}</p>
            <Button 
              onClick={() => setError("")}
              variant="link" 
              className="text-xs p-0 h-auto mt-1"
            >
              Fechar
            </Button>
          </div>
        )}

        {/* Comments Feed */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Reflexões da Comunidade</h3>
            <span className="text-sm text-muted-foreground">
              {isLoading ? "Carregando..." : `${comments.length} comentários`}
            </span>
          </div>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando comentários...</p>
            </div>
          ) : comments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center">
                <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">
                  Seja o primeiro a compartilhar sua reflexão sobre este dia!
                </p>
              </CardContent>
            </Card>
          ) : (
            comments.map((comment) => (
              <Card key={comment.id}>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {comment.authorInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{comment.author}</span>
                        <span className="text-xs text-muted-foreground">{comment.timestamp}</span>
                      </div>
                      <p className="text-sm leading-relaxed">{comment.text}</p>
                      <div className="flex items-center gap-4 pt-2">
                        <Button variant="ghost" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground">
                          <Heart className="h-4 w-4 mr-1" />
                          <span className="text-xs">{comment.likes}</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="h-auto p-0 text-muted-foreground hover:text-foreground">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          <span className="text-xs">{comment.replies}</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Encouragement */}
        <Card className="mt-8 border-primary/20 bg-primary/5">
          <CardContent className="pt-4">
            <p className="text-sm text-center text-muted-foreground">
              "Quão doces são as tuas palavras ao meu paladar! Mais que o mel à minha boca." - Salmos 119:103
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}