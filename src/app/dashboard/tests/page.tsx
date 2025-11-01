'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Play, Trash2, Calendar } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

interface TestCall {
  id: string;
  phoneNumber: string;
  status: string;
  scheduledAt: string | null;
  duration: number | null;
  createdAt: string;
  scenario: {
    id: string;
    name: string;
  };
}

interface Scenario {
  id: string;
  name: string;
  description: string | null;
}

export default function TestsPage() {
  const [testCalls, setTestCalls] = useState<TestCall[]>([]);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    phoneNumber: '',
    scenarioId: '',
    scheduledAt: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [callsRes, scenariosRes] = await Promise.all([
        fetch('/api/test-calls'),
        fetch('/api/scenarios'),
      ]);

      const calls = await callsRes.json();
      const scenariosData = await scenariosRes.json();

      setTestCalls(calls);
      setScenarios(scenariosData);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load test calls',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('/api/test-calls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to create test');

      toast({
        title: 'Success',
        description: 'Test call created successfully',
      });

      setDialogOpen(false);
      setFormData({ phoneNumber: '', scenarioId: '', scheduledAt: '' });
      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create test call',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteTest = async (id: string) => {
    try {
      const res = await fetch(`/api/test-calls/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete test');

      toast({
        title: 'Success',
        description: 'Test call deleted',
      });

      fetchData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete test call',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      SCHEDULED: 'outline',
      IN_PROGRESS: 'default',
      COMPLETED: 'secondary',
      FAILED: 'destructive',
    };

    return (
      <Badge variant={variants[status] || 'outline'}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Test Calls</h1>
          <p className="text-muted-foreground mt-2">Create and manage your voice AI test calls</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Test
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Test Call</DialogTitle>
              <DialogDescription>
                Set up a new voice AI test call with your desired configuration
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTest} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  placeholder="+1234567890"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scenario">Test Scenario</Label>
                <Select
                  value={formData.scenarioId}
                  onValueChange={(value) => setFormData({ ...formData, scenarioId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a scenario" />
                  </SelectTrigger>
                  <SelectContent>
                    {scenarios.map((scenario) => (
                      <SelectItem key={scenario.id} value={scenario.id}>
                        {scenario.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Schedule (Optional)</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Test</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Test Calls</CardTitle>
          <CardDescription>View and manage your test call history</CardDescription>
        </CardHeader>
        <CardContent>
          {testCalls.length === 0 ? (
            <div className="text-center py-12">
              <Play className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No test calls yet</h3>
              <p className="text-muted-foreground mb-4">Create your first test call to get started</p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Test Call
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {testCalls.map((call) => (
                <div
                  key={call.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <p className="font-semibold">{call.phoneNumber}</p>
                      {getStatusBadge(call.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{call.scenario.name}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                      {call.scheduledAt && (
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(call.scheduledAt).toLocaleString()}
                        </span>
                      )}
                      {call.duration && (
                        <span>Duration: {Math.floor(call.duration / 60)}:{(call.duration % 60).toString().padStart(2, '0')}</span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTest(call.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
