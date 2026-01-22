import { createClient } from '@supabase/supabase-js';

// These will be replaced with your actual Supabase credentials
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database helper functions
export const db = {
  // Get all events
  async getEvents() {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Add new event
  async addEvent(event) {
    const { data, error } = await supabase
      .from('events')
      .insert([event])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update event
  async updateEvent(id, updates) {
    const { data, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete event
  async deleteEvent(id) {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  },

  // Get yearly goal
  async getYearlyGoal() {
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'yearly_goal')
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data?.value || '';
  },

  // Save yearly goal
  async saveYearlyGoal(goal) {
    const { error } = await supabase
      .from('settings')
      .upsert({ key: 'yearly_goal', value: goal });
    
    if (error) throw error;
    return true;
  },

  // Get season summaries
  async getSeasonSummaries() {
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'season_summaries')
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data?.value ? JSON.parse(data.value) : {};
  },

  // Save season summaries
  async saveSeasonSummaries(summaries) {
    const { error } = await supabase
      .from('settings')
      .upsert({ key: 'season_summaries', value: JSON.stringify(summaries) });
    
    if (error) throw error;
    return true;
  },

  // Get notifications
  async getNotifications() {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    
    if (error) throw error;
    return data || [];
  },

  // Add notification
  async addNotification(notification) {
    const { error } = await supabase
      .from('notifications')
      .insert([notification]);
    
    if (error) throw error;
    return true;
  },

  // Delete notification
  async deleteNotification(id) {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    return true;
  }
};
