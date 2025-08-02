import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabase = createClient(supabaseUrl, publicAnonKey);

class ApiService {
  private baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-eac3c367`;
  private accessToken: string | null = null;

  async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`,
      ...options.headers as Record<string, string>,
    };
  
    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }
  
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });
  
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `Request failed with status ${response.status}`);
    }
  
    return response.json();
  }

  // Auth methods
  async signInWithEmail(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      this.accessToken = data.session?.access_token || null;
      return { user: data.user, session: data.session };
    } catch (error) {
      console.log('Email signin error:', error);
      throw error;
    }
  }

  async signInWithProvider(provider: 'google' | 'facebook' | 'github') {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.log(`${provider} signin error:`, error);
      throw error;
    }
  }

  async signUp(email: string, password: string, name: string) {
    try {
      const result = await this.request('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });

      // After successful signup, sign in the user
      const signInResult = await this.signInWithEmail(email, password);
      return signInResult;
    } catch (error) {
      console.log('Signup error:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      this.accessToken = null;
    } catch (error) {
      console.log('Signout error:', error);
      throw error;
    }
  }

  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;

      this.accessToken = data.session?.access_token || null;
      return data.session;
    } catch (error) {
      console.log('Get session error:', error);
      return null;
    }
  }

  async resetPassword(email: string) {
    try {
      return await this.request('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    } catch (error) {
      console.log('Reset password error:', error);
      throw error;
    }
  }

  // User methods
  async getUserProfile() {
    return this.request('/user/profile');
  }

  async updateUserProfile(name: string, email?: string) {
    return this.request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    });
  }

  // Groups methods
  async getDefaultGroup() {
    return this.request('/groups/default');
  }

  async joinGroup(groupId: string) {
    return this.request(`/groups/${groupId}/join`, {
      method: 'POST',
    });
  }

  // Progress methods
  async getUserProgress(groupId: string) {
    return this.request(`/progress/${groupId}`);
  }

  async markDayComplete(groupId: string, day: number) {
    return this.request(`/progress/${groupId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ day }),
    });
  }

  // Comments methods
  async getComments(groupId: string, day: number) {
    return this.request(`/comments/${groupId}/${day}`);
  }

  async postComment(groupId: string, day: number, text: string) {
    return this.request(`/comments/${groupId}/${day}`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }
}

export const apiService = new ApiService();