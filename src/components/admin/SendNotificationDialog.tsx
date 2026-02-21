import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, MessageSquare, Megaphone, AlertTriangle, Settings } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SendNotificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetUserId: string;
  targetUserEmail: string;
}

const typeOptions = [
  { value: 'message', label: 'Message', icon: MessageSquare, description: 'Personal message from admin' },
  { value: 'announcement', label: 'Announcement', icon: Megaphone, description: 'Feature updates, news' },
  { value: 'alert', label: 'Alert', icon: AlertTriangle, description: 'Important notices' },
  { value: 'system', label: 'System', icon: Settings, description: 'Account changes' },
];

const priorityOptions = [
  { value: 'low', label: 'Low', color: 'text-muted-foreground' },
  { value: 'normal', label: 'Normal', color: 'text-foreground' },
  { value: 'high', label: 'High', color: 'text-amber-500' },
  { value: 'urgent', label: 'Urgent', color: 'text-destructive' },
];

export function SendNotificationDialog({ 
  open, 
  onOpenChange, 
  targetUserId, 
  targetUserEmail 
}: SendNotificationDialogProps) {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    type: 'message',
    priority: 'normal',
    title: '',
    message: '',
    actionUrl: '',
    actionText: '',
  });

  const handleSend = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title and message are required',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSending(true);
      const { error } = await supabase.functions.invoke('admin-user-management', {
        body: {
          action: 'send_notification',
          targetUserId,
          notification: {
            type: formData.type,
            priority: formData.priority,
            title: formData.title.trim(),
            message: formData.message.trim(),
            action_url: formData.actionUrl.trim() || null,
            action_text: formData.actionText.trim() || null,
          },
        },
      });

      if (error) throw error;

      toast({
        title: 'Notification Sent',
        description: `Notification sent to ${targetUserEmail}`,
      });

      // Reset form and close
      setFormData({
        type: 'message',
        priority: 'normal',
        title: '',
        message: '',
        actionUrl: '',
        actionText: '',
      });
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error sending notification:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to send notification',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Send Notification</DialogTitle>
          <DialogDescription>
            Send a notification to {targetUserEmail}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map(opt => {
                    const Icon = opt.icon;
                    return (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {opt.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className={opt.color}>{opt.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="Notification title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message *</Label>
            <Textarea
              id="message"
              placeholder="Write your message..."
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="actionUrl">Action URL (optional)</Label>
              <Input
                id="actionUrl"
                placeholder="https://..."
                value={formData.actionUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, actionUrl: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="actionText">Button Text (optional)</Label>
              <Input
                id="actionText"
                placeholder="View Details"
                value={formData.actionText}
                onChange={(e) => setFormData(prev => ({ ...prev, actionText: e.target.value }))}
                maxLength={30}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            <Send className="h-4 w-4 mr-2" />
            {sending ? 'Sending...' : 'Send Notification'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
