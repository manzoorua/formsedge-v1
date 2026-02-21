import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Wrench, AlertTriangle, Users } from 'lucide-react';

interface MaintenanceNotificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  totalUsers: number;
}

const DEFAULT_TITLE = 'Scheduled Maintenance Notice';
const DEFAULT_MESSAGE = `We will be performing scheduled maintenance on [DATE] from [START TIME] to [END TIME] ([TIMEZONE]).

During this time, the service may be temporarily unavailable. We apologize for any inconvenience.

Thank you for your patience.`;

export function MaintenanceNotificationDialog({
  open,
  onOpenChange,
  totalUsers,
}: MaintenanceNotificationDialogProps) {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [formData, setFormData] = useState({
    title: DEFAULT_TITLE,
    message: DEFAULT_MESSAGE,
    actionUrl: '',
    actionText: 'View Status Page',
  });

  const handleSend = async () => {
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title and message are required.',
        variant: 'destructive',
      });
      return;
    }

    setSending(true);
    try {
      // First, fetch all user IDs
      const { data: searchResult, error: searchError } = await supabase.functions.invoke(
        'admin-user-management',
        {
          body: { action: 'search', searchQuery: '' },
        }
      );

      if (searchError) throw searchError;

      const userIds = (searchResult?.users || []).map((u: { user_id: string }) => u.user_id);

      if (userIds.length === 0) {
        toast({
          title: 'No Users Found',
          description: 'There are no users to send notifications to.',
          variant: 'destructive',
        });
        setSending(false);
        return;
      }

      // Send bulk notification
      const { error: sendError } = await supabase.functions.invoke('admin-user-management', {
        body: {
          action: 'send_bulk_notification',
          userIds,
          notification: {
            type: 'system',
            priority: 'high',
            title: formData.title.trim(),
            message: formData.message.trim(),
            action_url: formData.actionUrl.trim() || undefined,
            action_text: formData.actionUrl.trim() ? formData.actionText.trim() : undefined,
          },
        },
      });

      if (sendError) throw sendError;

      toast({
        title: 'Maintenance Notification Sent',
        description: `Successfully notified ${userIds.length} user${userIds.length !== 1 ? 's' : ''}.`,
      });

      // Reset form and close
      setFormData({
        title: DEFAULT_TITLE,
        message: DEFAULT_MESSAGE,
        actionUrl: '',
        actionText: 'View Status Page',
      });
      onOpenChange(false);
    } catch (error) {
      console.error('Error sending maintenance notification:', error);
      toast({
        title: 'Error',
        description: 'Failed to send maintenance notification. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-amber-500" />
            Send Maintenance Notification
          </DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            This will send a system notification to all {totalUsers} users.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Notification title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Notification message"
              rows={6}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              Edit the placeholders [DATE], [START TIME], [END TIME], and [TIMEZONE] with actual values.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="actionUrl">Action URL (optional)</Label>
            <Input
              id="actionUrl"
              value={formData.actionUrl}
              onChange={(e) => setFormData({ ...formData, actionUrl: e.target.value })}
              placeholder="https://status.example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="actionText">Action Button Text</Label>
            <Input
              id="actionText"
              value={formData.actionText}
              onChange={(e) => setFormData({ ...formData, actionText: e.target.value })}
              placeholder="View Status Page"
              disabled={!formData.actionUrl.trim()}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
            Cancel
          </Button>
          <Button onClick={handleSend} disabled={sending} className="gap-2">
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Users className="h-4 w-4" />
                Send to All Users
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
