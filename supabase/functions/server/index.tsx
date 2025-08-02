import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

console.log('Environment check:', {
  hasUrl: !!supabaseUrl,
  hasServiceKey: !!serviceRoleKey,
  url: supabaseUrl?.substring(0, 20) + '...'
});

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing required environment variables');
  throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// Helper function to get authenticated user
async function getAuthenticatedUser(request: Request) {
  const authHeader = request.headers.get('Authorization');
  console.log('Auth header present:', !!authHeader);
  
  if (!authHeader) {
    throw new Error('No authorization header provided');
  }
  
  const accessToken = authHeader.split(' ')[1];
  if (!accessToken) {
    throw new Error('No access token in authorization header');
  }
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error) {
      console.error('Auth error:', error);
      throw new Error(`Authentication failed: ${error.message}`);
    }
    
    if (!user) {
      throw new Error('No user found for token');
    }
    
    console.log('User authenticated:', user.id);
    return user;
  } catch (error) {
    console.error('getAuthenticatedUser error:', error);
    throw error;
  }
}

// Auth Routes
// Password reset request
app.post('/make-server-eac3c367/auth/reset-password', async (c) => {
  try {
    const { email } = await c.req.json();
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'https://your-app-domain.com/reset-password',
    });
    
    if (error) {
      console.log('Reset password error:', error);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.log('Reset password error:', error);
    return c.json({ error: 'Failed to send reset email' }, 500);
  }
});

app.post('/make-server-eac3c367/auth/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    console.log('Creating user with email:', email);
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    });
    
    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }
    
    if (!data.user) {
      return c.json({ error: 'Failed to create user' }, 500);
    }
    
    // Store user profile in database
    const { error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        id: data.user.id,
        email: data.user.email,
        name,
      });
    
    if (profileError) {
      console.error('Profile creation error:', profileError);
      // Continue anyway, as the auth user was created successfully
    }
    
    console.log('User created successfully:', data.user.id);
    return c.json({ user: data.user });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Get user profile
app.get('/make-server-eac3c367/user/profile', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    
    // Get profile from database
    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      console.error('Database error:', error);
      return c.json({ error: 'Database error' }, 500);
    }
    
    if (!profile) {
      // Create profile if it doesn't exist (for social login users)
      const newProfile = {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'Usuário',
      };
      
      const { data: createdProfile, error: createError } = await supabase
        .from('user_profiles')
        .insert(newProfile)
        .select()
        .single();
      
      if (createError) {
        console.error('Profile creation error:', createError);
        return c.json({ error: 'Failed to create profile' }, 500);
      }
      
      return c.json(createdProfile);
    }
    
    return c.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

// Update user profile
app.put('/make-server-eac3c367/user/profile', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    const { name, email } = await c.req.json();
    
    // Update profile in database
    const { data: updatedProfile, error } = await supabase
      .from('user_profiles')
      .update({
        name: name,
        email: email,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select()
      .single();
    
    if (error) {
      console.error('Profile update error:', error);
      return c.json({ error: 'Failed to update profile' }, 500);
    }
    
    // Update auth user metadata if name changed
    if (name) {
      await supabase.auth.admin.updateUserById(user.id, {
        user_metadata: { name }
      });
    }
    
    return c.json(updatedProfile);
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

// Groups Routes
app.get('/make-server-eac3c367/groups/default', async (c) => {
  try {
    // Get the default reading group with its readings
    const { data: group, error: groupError } = await supabase
      .from('reading_groups')
      .select('*')
      .eq('id', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890')
      .single();
    
    if (groupError) {
      console.error('Group fetch error:', groupError);
      return c.json({ error: 'Failed to get group data' }, 500);
    }
    
    // Get all readings for this group
    const { data: readings, error: readingsError } = await supabase
      .from('daily_readings')
      .select('*')
      .eq('group_id', group.id)
      .order('day_number', { ascending: true });
    
    if (readingsError) {
      console.error('Readings fetch error:', readingsError);
      return c.json({ error: 'Failed to get readings data' }, 500);
    }
    
    // Transform readings into the expected format
    const readingsMap = {};
    readings.forEach(reading => {
      readingsMap[reading.day_number] = {
        title: reading.title,
        text: reading.passage_text,
        reflection: reading.reflection,
        link: reading.bible_link
      };
    });
    
    const groupData = {
      id: group.id,
      title: group.title,
      description: group.description,
      image: group.image_url,
      duration: group.duration,
      daily_time: group.daily_time,
      participant_count: group.participant_count,
      created_by: group.created_by,
      created_at: group.created_at,
      readings: readingsMap
    };
    
    return c.json(groupData);
  } catch (error) {
    console.error('Get default group error:', error);
    return c.json({ error: 'Failed to get group data' }, 500);
  }
});

// Join group
app.post('/make-server-eac3c367/groups/:groupId/join', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    const groupId = c.req.param('groupId');
    
    // Convert short groupId to full UUID if needed
    const fullGroupId = groupId === 'default' ? 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' : groupId;
    
    // Check if user progress already exists
    const { data: existingProgress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('group_id', fullGroupId)
      .single();
    
    if (!existingProgress) {
      // Create new progress record
      const { error: progressError } = await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          group_id: fullGroupId,
          completed_days: []
        });
      
      if (progressError) {
        console.error('Progress creation error:', progressError);
        return c.json({ error: 'Failed to join group' }, 500);
      }
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Join group error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

// Get user progress
app.get('/make-server-eac3c367/progress/:groupId', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    const groupId = c.req.param('groupId');
    
    // Convert short groupId to full UUID if needed
    const fullGroupId = groupId === 'default' ? 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' : groupId;
    
    const { data: progress, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('group_id', fullGroupId)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      console.error('Progress fetch error:', error);
      return c.json({ error: 'Database error' }, 500);
    }
    
    if (!progress) {
      // Return default progress structure
      return c.json({
        user_id: user.id,
        group_id: fullGroupId,
        completed_days: [],
        joined_at: new Date().toISOString()
      });
    }
    
    return c.json(progress);
  } catch (error) {
    console.error('Get progress error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

// Mark day as completed
app.post('/make-server-eac3c367/progress/:groupId/complete', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    const groupId = c.req.param('groupId');
    const { day } = await c.req.json();
    
    // Convert short groupId to full UUID if needed
    const fullGroupId = groupId === 'default' ? 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' : groupId;
    
    // Get current progress
    const { data: currentProgress } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('group_id', fullGroupId)
      .single();
    
    let completedDays = currentProgress?.completed_days || [];
    
    // Add day to completed days if not already completed
    if (!completedDays.includes(day)) {
      completedDays.push(day);
      completedDays.sort((a, b) => a - b);
    }
    
    // Update progress in database
    const { data: updatedProgress, error } = await supabase
      .from('user_progress')
      .upsert({
        user_id: user.id,
        group_id: fullGroupId,
        completed_days: completedDays,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) {
      console.error('Progress update error:', error);
      return c.json({ error: 'Failed to update progress' }, 500);
    }
    
    return c.json(updatedProgress);
  } catch (error) {
    console.error('Mark day complete error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

// Comments Routes
app.get('/make-server-eac3c367/comments/:groupId/:day', async (c) => {
  try {
    const groupId = c.req.param('groupId');
    const day = parseInt(c.req.param('day'));
    
    // Convert short groupId to full UUID if needed
    const fullGroupId = groupId === 'default' ? 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' : groupId;
    
    const { data: comments, error } = await supabase
      .from('comments')
      .select('*')
      .eq('group_id', fullGroupId)
      .eq('day_number', day)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Comments fetch error:', error);
      return c.json({ error: 'Failed to get comments' }, 500);
    }
    
    // Transform to expected format
    const transformedComments = comments.map(comment => ({
      id: comment.id,
      author: comment.author_name,
      authorInitials: comment.author_initials,
      user_id: comment.user_id,
      text: comment.content,
      timestamp: comment.created_at,
      likes: comment.likes_count,
      replies: 0 // We don't have replies yet
    }));
    
    return c.json(transformedComments);
  } catch (error) {
    console.error('Get comments error:', error);
    return c.json({ error: 'Failed to get comments' }, 500);
  }
});

app.post('/make-server-eac3c367/comments/:groupId/:day', async (c) => {
  try {
    const user = await getAuthenticatedUser(c.req.raw);
    const groupId = c.req.param('groupId');
    const day = parseInt(c.req.param('day'));
    const { text } = await c.req.json();
    
    // Convert short groupId to full UUID if needed
    const fullGroupId = groupId === 'default' ? 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' : groupId;
    
    // Get user profile for name
    const { data: userProfile } = await supabase
      .from('user_profiles')
      .select('name')
      .eq('id', user.id)
      .single();
    
    const userName = userProfile?.name || user.user_metadata?.name || 'Usuário';
    const authorInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    
    // Insert comment
    const { data: newComment, error } = await supabase
      .from('comments')
      .insert({
        group_id: fullGroupId,
        day_number: day,
        user_id: user.id,
        author_name: userName,
        author_initials: authorInitials,
        content: text
      })
      .select()
      .single();
    
    if (error) {
      console.error('Comment creation error:', error);
      return c.json({ error: 'Failed to create comment' }, 500);
    }
    
    // Transform to expected format
    const transformedComment = {
      id: newComment.id,
      author: newComment.author_name,
      authorInitials: newComment.author_initials,
      user_id: newComment.user_id,
      text: newComment.content,
      timestamp: newComment.created_at,
      likes: newComment.likes_count,
      replies: 0
    };
    
    return c.json(transformedComment);
  } catch (error) {
    console.error('Post comment error:', error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
});

Deno.serve(app.fetch);