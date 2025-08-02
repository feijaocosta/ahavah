import { useState, useEffect } from "react";
import { PlanInvitationScreen } from "./components/PlanInvitationScreen";
import { AuthScreen } from "./components/AuthScreen";
import { GroupSelectionScreen } from "./components/GroupSelectionScreen";
import { ReadingScreen } from "./components/ReadingScreen";
import { CommentsScreen } from "./components/CommentsScreen";
import { ForgotPasswordScreen } from "./components/ForgotPasswordScreen";
import { ProfileEditScreen } from "./components/ProfileEditScreen";
import { apiService } from "./services/api";

type Screen = "invitation" | "auth" | "groupSelection" | "reading" | "comments" | "forgotPassword" | "profileEdit";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("invitation");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [commentsData, setCommentsData] = useState<{
    day: number;
    title: string;
  }>({ day: 1, title: "" });

  // Check for existing session on app load
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const session = await apiService.getSession();
      if (session) {
        setIsAuthenticated(true);
        
        // Check if user is already in a group and go directly to reading
        try {
          await apiService.getUserProgress('default');
          setCurrentScreen('reading');
        } catch {
          // If no progress found, user might need to join the group
          setCurrentScreen('groupSelection');
        }
      }
    } catch (error) {
      console.log('No existing session:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptInvite = () => {
    if (isAuthenticated) {
      // If already authenticated, go directly to reading after joining
      handleJoinGroup();
    } else {
      // If not authenticated, go to auth screen
      setCurrentScreen("auth");
    }
  };

  const handleCreateNewGroup = () => {
    if (isAuthenticated) {
      // If already authenticated, go to group selection
      setCurrentScreen("groupSelection");
    } else {
      // If not authenticated, go to auth screen
      setCurrentScreen("auth");
    }
  };

  const handleAuthSuccess = async () => {
    setIsAuthenticated(true);
    
    // Try to join the default group automatically if coming from accept invite
    try {
      await apiService.joinGroup('default');
      setCurrentScreen('reading');
    } catch {
      // If joining fails, go to group selection
      setCurrentScreen("groupSelection");
    }
  };

  const handleJoinGroup = async () => {
    try {
      await apiService.joinGroup('default');
      setCurrentScreen("reading");
    } catch (error) {
      console.error('Failed to join group:', error);
      // Handle error - maybe show an error message
    }
  };

  const handleCreateGroup = () => {
    // For now, also leads to the reading screen
    // Future: implement group creation flow
    setCurrentScreen("reading");
  };

  const handleBackToInvitation = async () => {
    // Sign out user when going back to invitation
    try {
      await apiService.signOut();
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
    setCurrentScreen("invitation");
  };

  const handleBackToGroupSelection = () => {
    setCurrentScreen("groupSelection");
  };

  const handleBackToReading = () => {
    setCurrentScreen("reading");
  };

  const handleGoToComments = (day: number, title: string) => {
    setCommentsData({ day, title });
    setCurrentScreen("comments");
  };

  const handleGoToForgotPassword = () => {
    setCurrentScreen("forgotPassword");
  };

  const handleGoToProfileEdit = () => {
    setCurrentScreen("profileEdit");
  };

  const handleBackToAuth = () => {
    setCurrentScreen("auth");
  };

  // Show loading screen while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-full max-w-sm mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop: Centered container with max-width, Mobile: Full width */}
      <div className="w-full max-w-sm md:max-w-md lg:w-1/3 lg:max-w-none mx-auto min-h-screen bg-background md:shadow-lg">
        {currentScreen === "invitation" && (
          <PlanInvitationScreen 
            onAcceptInvite={handleAcceptInvite}
            onCreateNewGroup={handleCreateNewGroup}
          />
        )}
        
        {currentScreen === "auth" && (
          <AuthScreen 
            onBack={handleBackToInvitation}
            onAuthSuccess={handleAuthSuccess}
            onForgotPassword={handleGoToForgotPassword}
          />
        )}

        {currentScreen === "forgotPassword" && (
          <ForgotPasswordScreen 
            onBack={handleBackToAuth}
          />
        )}

        {currentScreen === "groupSelection" && (
          <GroupSelectionScreen 
            onBack={handleBackToAuth}
            onJoinGroup={handleJoinGroup}
            onCreateNewGroup={handleCreateGroup}
          />
        )}
        
        {currentScreen === "reading" && (
          <ReadingScreen 
            onBack={handleBackToInvitation}
            onGoToComments={handleGoToComments}
            onEditProfile={handleGoToProfileEdit}
          />
        )}

        {currentScreen === "profileEdit" && (
          <ProfileEditScreen 
            onBack={handleBackToReading}
            onProfileUpdated={() => {
              // Profile updated successfully, could show a toast or refresh data
              console.log('Profile updated successfully');
            }}
          />
        )}
        
        {currentScreen === "comments" && (
          <CommentsScreen 
            onBack={handleBackToReading}
            selectedDay={commentsData.day}
            readingTitle={commentsData.title}
          />
        )}
      </div>
    </div>
  );
}