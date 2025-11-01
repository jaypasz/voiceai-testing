'use client';

import { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, Volume2, Download, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface Recording {
  id: string;
  phoneNumber: string;
  status: string;
  duration: number | null;
  recordingUrl: string | null;
  completedAt: string | null;
  scenario: {
    name: string;
  };
}

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [filteredRecordings, setFilteredRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetchRecordings();
  }, []);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFilteredRecordings(recordings);
    } else {
      setFilteredRecordings(recordings.filter(r => r.status === statusFilter));
    }
  }, [statusFilter, recordings]);

  const fetchRecordings = async () => {
    try {
      const res = await fetch('/api/test-calls?status=COMPLETED');
      const data = await res.json();
      setRecordings(data);
      setFilteredRecordings(data);
    } catch (error) {
      console.error('Error fetching recordings:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = (recording: Recording) => {
    if (!recording.recordingUrl) return;

    if (playingId === recording.id) {
      audioRef.current?.pause();
      setPlayingId(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = recording.recordingUrl;
        audioRef.current.volume = volume;
        audioRef.current.play();
      }
      setPlayingId(recording.id);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Recordings</h1>
        <p className="text-muted-foreground mt-2">Listen to and manage your test call recordings</p>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Recordings</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Call Recordings</CardTitle>
          <CardDescription>Browse and play your recorded test calls</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRecordings.length === 0 ? (
            <div className="text-center py-12">
              <Volume2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No recordings found</h3>
              <p className="text-muted-foreground">Complete some test calls to see recordings here</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecordings.map((recording) => (
                <div
                  key={recording.id}
                  className="p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <p className="font-semibold">{recording.phoneNumber}</p>
                        <Badge variant={recording.status === 'COMPLETED' ? 'secondary' : 'destructive'}>
                          {recording.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{recording.scenario.name}</p>
                      {recording.completedAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(recording.completedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                    {recording.recordingUrl && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => togglePlay(recording)}
                      >
                        {playingId === recording.id ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>

                  {playingId === recording.id && (
                    <div className="space-y-3 pt-3 border-t border-border">
                      <div className="flex items-center space-x-3">
                        <span className="text-xs text-muted-foreground w-12">
                          {formatTime(currentTime)}
                        </span>
                        <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{
                              width: `${(currentTime / (recording.duration || 1)) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-12 text-right">
                          {formatTime(recording.duration || 0)}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Volume2 className="h-4 w-4 text-muted-foreground" />
                        <Slider
                          value={[volume]}
                          onValueChange={handleVolumeChange}
                          max={1}
                          step={0.1}
                          className="w-24"
                        />
                      </div>
                    </div>
                  )}

                  {!recording.recordingUrl && (
                    <p className="text-sm text-muted-foreground italic">No recording available</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setPlayingId(null)}
        className="hidden"
      />
    </div>
  );
}
