import { useState } from 'react';
import { Send, Users, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BulkNotificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedUsers: { id: string; email: string }[];
  onSuccess?: () => void;
}

export function BulkNotificationDialog({
  open,
  onOpenChange,
  selectedUsers,
  onSuccess,
}: BulkNotificationDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'message' as 'message' | 'announcement' | 'alert' | 'system',
    priority: 'normal' as 'low' | 'normal' | 'high' | 'urgent',
    title: '',
    message: '',
    action_url: '',
    action_text: '',
  });

  const handleSend = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: 'Missing fields',
        description: 'Please provide a title and message.',
        variant: 'destructive',
      });
      return;
    }

    if (selectedUsers.length === 0) {
      toast({
        title: 'No users selected',
        description: 'Please select at least one user.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-user-management', {
        body: {
          action: 'send_bulk_notification',
          user_ids: selectedUsers.map(u => u.id),
          notification: {
            type: formData.type,
            priority: formData.priority,
            title: formData.title,
            message: formData.message,
            action_url: formData.action_url || undefined,
            action_text: formData.action_text || undefined,
          },
        },
      });

      if (error) throw error;

      toast({
        title: 'Notifications sent',
        description: `Successfully sent to ${data.sent_count || selectedUsers.length} users.`,
      });

      setFormData({
        type: 'message',
        priority: 'normal',
        title: '',
        message: '',
        action_url: '',
        action_text: '',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: 'Failed to send',
        description: error.message || 'An error occurred.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Send Bulk Notification
          </DialogTitle>
          <DialogDescription>
            Send a notification to {selectedUsers.length} selected user{selectedUsers.length !== 1 ? 's' : ''}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Recipients summary */}
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{selectedUsers.length} recipients</Badge>
            </div>
            <div className="text-xs text-muted-foreground max-h-20 overflow-y-auto">
              {selectedUsers.slice(0, 5).map(u => u.email).join(', ')}
              {selectedUsers.length > 5 && ` and ${selectedUsers.length - 5} more...`}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="message">💬 Message</SelectItem>
                  <SelectItem value="announcement">📢 Announcement</SelectItem>
                  <SelectItem value="alert">⚠️ Alert</SelectItem>
                  <SelectItem value="system">⚙️ System</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(v) => setFormData({ ...formData, priority: v as any })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Title *</Label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Notification title"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label>Message *</Label>
            <Textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Write your message..."
              rows={4}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">
              {formData.message.length}/500
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Action URL (optional)</Label>
              <Input
                value={formData.action_url}
                onChange={(e) => setFormData({ ...formData, action_url: e.target.value })}
                placeholder="https://..."
                type="url"
              />
            </div>
            <div className="space-y-2">
              <Label>Button Text</Label>
              <Input
                value={formData.action_text}
                onChange={(e) => setFormData({ ...formData, action_text: e.target.value })}
                placeholder="Learn More"
                maxLength={30}
                disabled={!formData.action_url}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send to {selectedUsers.length} Users
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
