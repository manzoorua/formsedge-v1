import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useFunnels } from '@/hooks/useFunnels';
import { supabase } from '@/integrations/supabase/client';
import { useSubscription } from '@/hooks/useSubscription';
import { useAdmin } from '@/hooks/useAdmin';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Plus, 
  Workflow, 
  MoreVertical, 
  Edit, 
  Copy, 
  Trash2, 
  ExternalLink,
  BarChart3,
  Eye,
  Sparkles,
  Settings,
  LogOut,
  Zap,
  BookOpen,
  FileText,
  Shield,
  Link as LinkIcon,
  Edit2
} from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import { AIFunnelAssistantModal } from '@/components/ai/AIFunnelAssistantModal';
import { GlobalSettingsDialog } from '@/components/GlobalSettingsDialog';
import { UpgradeModal } from '@/components/UpgradeModal';
import { AnimatedProfileButton } from '@/components/AnimatedProfileButton';
import { NotificationBell } from '@/components/NotificationBell';
import { ReferralBanner } from '@/components/ReferralBanner';
import { ReferralPopup } from '@/components/ReferralPopup';
import { RewardsPopup } from '@/components/RewardsPopup';
import type { Funnel } from '@/types/funnel';
import formsEdgeLogo from "@/assets/formsedge-logo.png";

interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  company_name: string;
  avatar_url?: string;
  subscription_plan: 'free' | 'pro' | 'enterprise';
}

const FunnelsDashboard = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const { funnels, loading, createFunnel, deleteFunnel, duplicateFunnel } = useFunnels();
  const { isAdmin } = useAdmin();
  const { currentTier, limits, isWithinLimit } = useSubscription(isAdmin ?? false);
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedFunnel, setSelectedFunnel] = useState<Funnel | null>(null);
  const [newFunnelName, setNewFunnelName] = useState('');
  const [newFunnelDescription, setNewFunnelDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [aiModalOpen, setAIModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [newFunnelRename, setNewFunnelRename] = useState('');
  const [referralPopupOpen, setReferralPopupOpen] = useState(false);
  const [rewardsPopupOpen, setRewardsPopupOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();
      
      if (profileData) {
        setProfile(profileData as unknown as Profile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48"></div>
          <div className="h-4 bg-muted rounded w-32"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleCreateFunnel = async () => {
    if (!newFunnelName.trim()) return;
    
    setCreating(true);
    const funnel = await createFunnel(newFunnelName, newFunnelDescription);
    setCreating(false);
    
    if (funnel) {
      setCreateDialogOpen(false);
      setNewFunnelName('');
      setNewFunnelDescription('');
    }
  };

  const handleDeleteFunnel = async () => {
    if (!selectedFunnel) return;
    
    await deleteFunnel(selectedFunnel.id);
    setDeleteDialogOpen(false);
    setSelectedFunnel(null);
  };

  const handleDuplicateFunnel = async (funnel: Funnel) => {
    await duplicateFunnel(funnel.id);
  };

  const handleCopyLink = async (funnel: Funnel) => {
    if (funnel.status !== 'published') {
      return;
    }
    const funnelUrl = `${window.location.origin}/funnel/${funnel.slug}`;
    try {
      await navigator.clipboard.writeText(funnelUrl);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const handleRenameFunnel = async () => {
    if (!selectedFunnel || !newFunnelRename.trim()) return;
    
    try {
      const { error } = await supabase
        .from('funnels')
        .update({ name: newFunnelRename.trim() })
        .eq('id', selectedFunnel.id);

      if (error) throw error;

      // Trigger refetch by updating local state
      window.location.reload();
    } catch (error: any) {
      console.error('Failed to rename funnel:', error);
    }
    
    setRenameDialogOpen(false);
    setSelectedFunnel(null);
    setNewFunnelRename('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-success';
      case 'draft': return 'bg-warning';
      case 'archived': return 'bg-muted';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header - matching Dashboard.tsx */}
      <header className="bg-background border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/">
            <img src={formsEdgeLogo} alt="FormsEdge" className="h-8 w-auto" />
          </Link>
          
          <div className="flex items-center space-x-4">
            <Badge variant={isAdmin ? "default" : "secondary"} className="capitalize font-medium">
              {isAdmin ? "Admin" : `${currentTier} plan`}
            </Badge>
            <Button 
              variant="ghost" 
              size="sm" 
              asChild
              className="group bg-gradient-to-r from-primary/15 to-primary/5 hover:from-primary/25 hover:to-primary/15 border-2 border-primary/50 hover:border-primary/70 ring-1 ring-primary/20 hover:ring-primary/30 text-primary font-semibold shadow-sm shadow-primary/20 transition-all duration-300 hover:scale-105 hover:shadow-lg dark:from-primary/20 dark:to-primary/10 dark:hover:from-primary/30 dark:hover:to-primary/20 dark:border-primary/40 dark:hover:border-primary/60"
            >
              <Link to="/docs">
                <BookOpen className="h-4 w-4 mr-2 text-primary group-hover:animate-pulse" />
                Tutorial
              </Link>
            </Button>
            <Button 
              asChild
              variant="ghost"
              size="sm"
              className="group relative overflow-hidden bg-gradient-to-r from-indigo-500/20 to-violet-500/10 hover:from-indigo-500/30 hover:to-violet-500/20 border-2 border-indigo-500/50 hover:border-indigo-500/70 ring-1 ring-indigo-500/20 hover:ring-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-semibold shadow-sm shadow-indigo-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/30"
            >
              <Link to="/dashboard" className="relative">
                <span className="relative z-10 flex items-center gap-2">
                  <FileText className="h-4 w-4 group-hover:animate-pulse" />
                  Forms
                </span>
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </Link>
            </Button>
            <Button 
              asChild
              className="bg-gradient-primary hover:opacity-90 text-white shadow-primary"
              size="sm"
            >
              <Link to="/dashboard/integrations">
                <Zap className="h-4 w-4 mr-2" />
                Integrations
              </Link>
            </Button>
            {isAdmin ? (
              <Button
                asChild
                className="bg-gradient-primary hover:opacity-90 text-white shadow-primary"
                size="sm"
              >
                <Link to="/admin">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin Panel
                </Link>
              </Button>
            ) : currentTier === 'free' && (
              <Button
                onClick={() => setUpgradeModalOpen(true)}
                className="bg-gradient-primary hover:opacity-90 text-white shadow-primary"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Go PRO
              </Button>
            )}
            <NotificationBell />
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={() => setSettingsOpen(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section - matching Dashboard.tsx */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xl font-bold text-foreground">Hi</h2>
            <AnimatedProfileButton 
              firstName={profile?.first_name || 'User'}
              avatarUrl={profile?.avatar_url}
            />
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            Create and manage your funnels here. <span className="font-medium text-primary">Click on your name to Refer & Earn!</span>
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Funnels</p>
                  <p className="text-3xl font-bold text-foreground">{funnels.length}</p>
                </div>
                <Workflow className="h-8 w-8 text-primary opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Published</p>
                  <p className="text-3xl font-bold text-foreground">
                    {funnels.filter(f => f.status === 'published').length}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-success opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Drafts</p>
                  <p className="text-3xl font-bold text-foreground">
                    {funnels.filter(f => f.status === 'draft').length}
                  </p>
                </div>
                <Edit className="h-8 w-8 text-warning opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Banner */}
        <ReferralBanner
          onOpenReferralPopup={() => setReferralPopupOpen(true)}
          onOpenRewardsPopup={() => setRewardsPopupOpen(true)}
        />

        {/* Your Funnels Section - with buttons moved here */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Your Funnels</h2>
              {!isAdmin && currentTier === 'free' && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {funnels.length}/{limits.maxForms} funnels used
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setAIModalOpen(true)}
                className="group relative overflow-hidden bg-gradient-to-r from-amber-100/80 to-yellow-50/60 hover:from-amber-200/90 hover:to-yellow-100/80 border-2 border-amber-400 hover:border-amber-500 ring-1 ring-amber-200/50 hover:ring-amber-300/60 text-amber-800 font-semibold hover:text-amber-900 shadow-sm shadow-amber-200/50 transition-all duration-300 hover:scale-105 hover:shadow-lg dark:from-amber-900/30 dark:to-yellow-900/20 dark:hover:from-amber-800/40 dark:hover:to-yellow-800/30 dark:border-amber-600 dark:hover:border-amber-500 dark:ring-amber-700/40 dark:hover:ring-amber-600/50 dark:text-amber-200 dark:hover:text-amber-100"
              >
                <span className="relative z-10 flex items-center">
                  <Sparkles className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                  Generate with AI ✨
                </span>
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </Button>
              <Button 
                onClick={() => setCreateDialogOpen(true)} 
                className="shadow-primary bg-gradient-primary text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Funnel
              </Button>
            </div>
          </div>
        </div>

        {/* Funnels Grid */}
        {funnels.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Workflow className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <CardTitle className="mb-2">No funnels yet</CardTitle>
              <CardDescription className="mb-4">
                Create your first funnel to start converting visitors into customers
              </CardDescription>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => setAIModalOpen(true)}
                  className="group relative overflow-hidden bg-gradient-to-r from-amber-500/15 to-amber-500/5 hover:from-amber-500/25 hover:to-amber-500/15 border-2 border-amber-500/50 hover:border-amber-500/70 ring-1 ring-amber-500/20 hover:ring-amber-500/30 text-amber-700 font-bold shadow-sm shadow-amber-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg dark:from-amber-500/20 dark:to-amber-500/10 dark:hover:from-amber-500/30 dark:hover:to-amber-500/20 dark:border-amber-500/40 dark:hover:border-amber-500/60 dark:text-amber-400"
                >
                  <span className="relative z-10 flex items-center">
                    <Sparkles className="h-4 w-4 mr-2 group-hover:animate-pulse" />
                    Generate with AI ✨
                  </span>
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-amber-200/30 to-transparent" />
                </Button>
                <Button onClick={() => setCreateDialogOpen(true)} className="bg-gradient-primary text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Funnel
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {funnels.map((funnel, index) => {
              const gradientClasses = [
                'bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-900/50 dark:to-violet-800/50 border-purple-200 dark:border-purple-700',
                'bg-gradient-to-br from-teal-50 to-cyan-100 dark:from-teal-900/50 dark:to-cyan-800/50 border-teal-200 dark:border-teal-700',
                'bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-800/50 border-blue-200 dark:border-blue-700',
                'bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/50 dark:to-amber-800/50 border-orange-200 dark:border-orange-700',
              ];
              const gradientClass = gradientClasses[index % gradientClasses.length];

              return (
                <Card key={funnel.id} className={`${gradientClass} hover:shadow-hover transition-all duration-300 hover:scale-[1.02] border-2`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge className={`${getStatusColor(funnel.status)} text-white capitalize`}>
                        {funnel.status}
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/funnels/${funnel.id}`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to={`/funnels/${funnel.id}/analytics`}>
                              <BarChart3 className="h-4 w-4 mr-2" />
                              Analytics
                            </Link>
                          </DropdownMenuItem>
                          {funnel.status === 'published' && (
                            <DropdownMenuItem asChild>
                              <a href={`/funnel/${funnel.slug}`} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Live
                              </a>
                            </DropdownMenuItem>
                          )}
                          {funnel.status === 'published' && (
                            <DropdownMenuItem onClick={() => handleCopyLink(funnel)}>
                              <LinkIcon className="h-4 w-4 mr-2" />
                              Copy link
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleDuplicateFunnel(funnel)}>
                            <Copy className="h-4 w-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => {
                            setSelectedFunnel(funnel);
                            setNewFunnelRename(funnel.name);
                            setRenameDialogOpen(true);
                          }}>
                            <Edit2 className="h-4 w-4 mr-2" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              setSelectedFunnel(funnel);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardTitle className="line-clamp-1">{funnel.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {funnel.description || 'No description'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <span>Updated {new Date(funnel.updated_at).toLocaleDateString()}</span>
                    </div>
                    <Button variant="secondary" className="w-full" asChild>
                      <Link to={`/funnels/${funnel.id}`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Funnel
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Funnel Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Funnel</DialogTitle>
            <DialogDescription>
              Give your funnel a name and optional description to get started.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="funnel-name">Funnel Name</Label>
              <Input
                id="funnel-name"
                placeholder="e.g., Lead Capture Funnel"
                value={newFunnelName}
                onChange={(e) => setNewFunnelName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="funnel-description">Description (optional)</Label>
              <Textarea
                id="funnel-description"
                placeholder="What is this funnel for?"
                value={newFunnelDescription}
                onChange={(e) => setNewFunnelDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreateFunnel} 
              disabled={!newFunnelName.trim() || creating}
              className="bg-gradient-primary text-white"
            >
              {creating ? 'Creating...' : 'Create Funnel'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Funnel?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{selectedFunnel?.name}" and all its steps. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteFunnel} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rename Funnel Dialog */}
      <Dialog open={renameDialogOpen} onOpenChange={setRenameDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Funnel</DialogTitle>
            <DialogDescription>
              Enter a new name for your funnel.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rename-funnel">Funnel Name</Label>
              <Input
                id="rename-funnel"
                placeholder="e.g., Lead Capture Funnel"
                value={newFunnelRename}
                onChange={(e) => setNewFunnelRename(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newFunnelRename.trim()) {
                    handleRenameFunnel();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleRenameFunnel} 
              disabled={!newFunnelRename.trim()}
              className="bg-gradient-primary text-white"
            >
              Rename
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Funnel Assistant Modal */}
      <AIFunnelAssistantModal 
        open={aiModalOpen} 
        onClose={() => setAIModalOpen(false)} 
      />

      {/* Global Settings Dialog */}
      <GlobalSettingsDialog 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen}
        profile={profile}
        onProfileUpdate={setProfile}
      />

      {/* Upgrade Modal */}
      <UpgradeModal 
        open={upgradeModalOpen} 
        onOpenChange={setUpgradeModalOpen} 
      />

      <ReferralPopup
        open={referralPopupOpen}
        onOpenChange={setReferralPopupOpen}
        onShowRewards={() => {
          setReferralPopupOpen(false);
          setRewardsPopupOpen(true);
        }}
      />

      <RewardsPopup
        open={rewardsPopupOpen}
        onOpenChange={setRewardsPopupOpen}
        onBack={() => {
          setRewardsPopupOpen(false);
          setReferralPopupOpen(true);
        }}
      />
    </div>
  );
};

export default FunnelsDashboard;
