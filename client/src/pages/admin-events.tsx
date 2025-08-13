import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Edit2, Trash2, Calendar, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Event } from "@shared/schema";

export default function AdminEvents() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [newEventOpen, setNewEventOpen] = useState(false);
  const [editEventOpen, setEditEventOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDescription, setNewEventDescription] = useState("");

  // Get all events for admin
  const { data: events, refetch } = useQuery<Event[]>({
    queryKey: ['admin-events'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/events');
      return response.json();
    }
  });

  const createEventMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/admin/events", {
        title: newEventTitle,
        description: newEventDescription
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Event Created",
        description: "New event has been successfully created",
      });
      setNewEventOpen(false);
      setNewEventTitle("");
      setNewEventDescription("");
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create event",
        variant: "destructive",
      });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<Event> }) => {
      const response = await apiRequest("PATCH", `/api/admin/events/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Event Updated",
        description: "Event has been successfully updated",
      });
      setEditEventOpen(false);
      setEditingEvent(null);
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update event",
        variant: "destructive",
      });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/admin/events/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Event Deleted",
        description: "Event has been successfully deleted",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete event",
        variant: "destructive",
      });
    },
  });

  const handleCreateEvent = () => {
    if (!newEventTitle.trim() || !newEventDescription.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in both title and description",
        variant: "destructive",
      });
      return;
    }
    createEventMutation.mutate();
  };

  const handleEditEvent = (event: Event) => {
    setEditingEvent(event);
    setEditEventOpen(true);
  };

  const handleUpdateEvent = () => {
    if (!editingEvent) return;
    updateEventMutation.mutate({
      id: editingEvent.id,
      updates: editingEvent
    });
  };

  const handleToggleActive = (event: Event) => {
    updateEventMutation.mutate({
      id: event.id,
      updates: { isActive: !event.isActive }
    });
  };

  const handleDeleteEvent = (id: number) => {
    if (confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      deleteEventMutation.mutate(id);
    }
  };

  const activeEventsCount = events?.filter(e => e.isActive).length || 0;
  const totalEventsCount = events?.length || 0;

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b-4 border-black px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setLocation("/admin")}
              className="brutal-button-secondary"
              data-testid="button-back-to-admin"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              BACK TO ADMIN
            </Button>
            <h1 className="text-4xl text-display text-black" data-testid="heading-events-management">
              EVENTS MANAGEMENT
            </h1>
          </div>
          
          <Dialog open={newEventOpen} onOpenChange={setNewEventOpen}>
            <DialogTrigger asChild>
              <Button className="brutal-button" data-testid="button-add-event">
                <Plus className="mr-2 h-4 w-4" />
                ADD NEW EVENT
              </Button>
            </DialogTrigger>
            <DialogContent className="brutal-card max-w-2xl max-h-[90vh] overflow-y-auto dialog-content-stable">
              <DialogHeader>
                <DialogTitle className="text-display text-black">CREATE NEW EVENT</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="event-title" className="text-mono font-bold text-black">
                    Event Title
                  </Label>
                  <Input
                    id="event-title"
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    className="h-12 border-4 border-black rounded-none text-mono font-bold"
                    placeholder="e.g., Startup Pitch Competition"
                    data-testid="input-event-title"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="event-description" className="text-mono font-bold text-black">
                    Event Description
                  </Label>
                  <Textarea
                    id="event-description"
                    value={newEventDescription}
                    onChange={(e) => setNewEventDescription(e.target.value)}
                    className="border-4 border-black rounded-none text-mono"
                    placeholder="Describe what this event is about and what participants can expect..."
                    rows={4}
                    data-testid="textarea-event-description"
                  />
                </div>
                
                <div className="flex justify-end gap-4">
                  <Button
                    onClick={() => setNewEventOpen(false)}
                    className="brutal-button-secondary"
                    data-testid="button-cancel-event"
                  >
                    CANCEL
                  </Button>
                  <Button
                    onClick={handleCreateEvent}
                    disabled={createEventMutation.isPending}
                    className="brutal-button"
                    data-testid="button-save-event"
                  >
                    {createEventMutation.isPending ? 'CREATING...' : 'CREATE EVENT'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="brutal-card">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-black mb-2" data-testid="stat-total-events">
                {totalEventsCount}
              </div>
              <div className="text-mono text-black/60 uppercase tracking-wide">Total Events</div>
            </CardContent>
          </Card>
          
          <Card className="brutal-card">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-green-600 mb-2" data-testid="stat-active-events">
                {activeEventsCount}
              </div>
              <div className="text-mono text-black/60 uppercase tracking-wide">Active Events</div>
            </CardContent>
          </Card>
          
          <Card className="brutal-card">
            <CardContent className="p-6 text-center">
              <div className="text-4xl font-bold text-orange-600 mb-2" data-testid="stat-inactive-events">
                {totalEventsCount - activeEventsCount}
              </div>
              <div className="text-mono text-black/60 uppercase tracking-wide">Inactive Events</div>
            </CardContent>
          </Card>
        </div>

        {/* Events List */}
        <div className="space-y-4">
          <h2 className="text-3xl text-display text-black" data-testid="heading-events-list">
            ALL EVENTS
          </h2>
          
          {events && events.length > 0 ? (
            <div className="grid gap-4">
              {events.map((event) => (
                <Card key={event.id} className="brutal-card">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-xl font-bold text-black" data-testid={`event-title-${event.id}`}>
                            {event.title}
                          </h3>
                          <div className={`px-3 py-1 rounded-none border-2 ${
                            event.isActive 
                              ? 'bg-green-100 border-green-500 text-green-800' 
                              : 'bg-gray-100 border-gray-500 text-gray-800'
                          }`}>
                            <span className="text-xs font-bold uppercase">
                              {event.isActive ? 'ACTIVE' : 'INACTIVE'}
                            </span>
                          </div>
                        </div>
                        <p className="text-black/80 text-mono leading-relaxed" data-testid={`event-description-${event.id}`}>
                          {event.description}
                        </p>
                        <div className="text-xs text-black/60 text-mono mt-3">
                          Created: {new Date(event.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={event.isActive}
                          onCheckedChange={() => handleToggleActive(event)}
                          data-testid={`switch-event-active-${event.id}`}
                        />
                        <Button
                          onClick={() => handleEditEvent(event)}
                          className="brutal-button-secondary p-2"
                          data-testid={`button-edit-event-${event.id}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="brutal-button bg-red-500 hover:bg-red-600 text-white p-2"
                          data-testid={`button-delete-event-${event.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="brutal-card">
              <CardContent className="p-12 text-center">
                <Calendar className="h-16 w-16 text-black/40 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-black mb-2">No Events Yet</h3>
                <p className="text-black/60 text-mono mb-6">
                  Create your first event to get started with event management.
                </p>
                <Button
                  onClick={() => setNewEventOpen(true)}
                  className="brutal-button"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  CREATE FIRST EVENT
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Edit Event Dialog */}
      <Dialog open={editEventOpen} onOpenChange={setEditEventOpen}>
        <DialogContent className="brutal-card max-w-2xl max-h-[90vh] overflow-y-auto dialog-content-stable">
          <DialogHeader>
            <DialogTitle className="text-display text-black">EDIT EVENT</DialogTitle>
          </DialogHeader>
          {editingEvent && (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="edit-event-title" className="text-mono font-bold text-black">
                  Event Title
                </Label>
                <Input
                  id="edit-event-title"
                  value={editingEvent.title}
                  onChange={(e) => setEditingEvent({...editingEvent, title: e.target.value})}
                  className="h-12 border-4 border-black rounded-none text-mono font-bold"
                  data-testid="input-edit-event-title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-event-description" className="text-mono font-bold text-black">
                  Event Description
                </Label>
                <Textarea
                  id="edit-event-description"
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({...editingEvent, description: e.target.value})}
                  className="border-4 border-black rounded-none text-mono"
                  rows={4}
                  data-testid="textarea-edit-event-description"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editingEvent.isActive}
                    onCheckedChange={(checked) => setEditingEvent({...editingEvent, isActive: checked})}
                    data-testid="switch-edit-event-active"
                  />
                  <Label className="text-mono font-bold text-black">Active Event</Label>
                </div>
              </div>
              
              <div className="flex justify-end gap-4">
                <Button
                  onClick={() => setEditEventOpen(false)}
                  className="brutal-button-secondary"
                  data-testid="button-cancel-edit"
                >
                  CANCEL
                </Button>
                <Button
                  onClick={handleUpdateEvent}
                  disabled={updateEventMutation.isPending}
                  className="brutal-button"
                  data-testid="button-save-edit"
                >
                  {updateEventMutation.isPending ? 'UPDATING...' : 'UPDATE EVENT'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}