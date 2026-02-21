-- Create user_notifications table for admin-to-user messaging
CREATE TABLE public.user_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  
  -- Message content
  type TEXT NOT NULL DEFAULT 'message', -- 'message', 'announcement', 'alert', 'system'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Metadata
  priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
  action_url TEXT,
  action_text TEXT,
  metadata JSONB DEFAULT '{}',
  
  -- Status tracking
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  -- Admin tracking
  sent_by UUID,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ
);

-- Indexes for efficient queries
CREATE INDEX idx_user_notifications_user_unread ON user_notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX idx_user_notifications_created ON user_notifications(created_at DESC);
CREATE INDEX idx_user_notifications_user_id ON user_notifications(user_id);

-- Enable Row-Level Security
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;

-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications" ON user_notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can mark their own notifications as read
CREATE POLICY "Users can update own notifications" ON user_notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Admins can insert notifications
CREATE POLICY "Admins can send notifications" ON user_notifications
  FOR INSERT WITH CHECK (check_is_admin(auth.uid()));

-- Admins can view all notifications for audit
CREATE POLICY "Admins can view all notifications" ON user_notifications
  FOR SELECT USING (check_is_admin(auth.uid()));

-- Enable realtime for user_notifications
ALTER TABLE user_notifications REPLICA IDENTITY FULL;