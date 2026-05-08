import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, UserPlus, Phone, AlertTriangle, CheckCircle2,
  Clock, MapPin, Trash2, Bell, BellOff, PhoneCall, X
} from "lucide-react";

type Contact = {
  id: string;
  name: string;
  contact: string;
  relationship: string;
};

type CheckIn = {
  id: string;
  label: string;
  time: string;
  gracePeriodMins: number;
  active: boolean;
  status: "pending" | "completed" | "missed";
};

type LocationMode = "city" | "precise";

const RELATIONSHIPS = ["Family", "Friend", "Partner", "Colleague", "Other"];

const EMERGENCY_NUMBERS: Record<string, { police: string; ambulance: string; label: string }> = {
  "Europe": { police: "112", ambulance: "112", label: "EU Emergency" },
  "USA": { police: "911", ambulance: "911", label: "US Emergency" },
  "UK": { police: "999", ambulance: "999", label: "UK Emergency" },
  "Australia": { police: "000", ambulance: "000", label: "AU Emergency" },
  "Thailand": { police: "191", ambulance: "1669", label: "Thailand" },
};

export default function SafetyCheckin() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([
    { id: "1", name: "Sarah (home)", contact: "sarah@example.com", relationship: "Family" },
  ]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([
    { id: "1", label: "Evening check-in", time: "20:00", gracePeriodMins: 30, active: true, status: "pending" },
  ]);
  const [locationMode, setLocationMode] = useState<LocationMode>("city");
  const [sosOpen, setSosOpen] = useState(false);
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", contact: "", relationship: "Friend" });
  const [newCheckIn, setNewCheckIn] = useState({ label: "", time: "09:00", gracePeriodMins: 30 });
  const [selectedRegion, setSelectedRegion] = useState("Europe");

  function addContact() {
    if (!newContact.name || !newContact.contact) {
      toast({ title: "Missing fields", description: "Please fill in name and contact details.", variant: "destructive" });
      return;
    }
    setContacts(prev => [...prev, { ...newContact, id: crypto.randomUUID() }]);
    setNewContact({ name: "", contact: "", relationship: "Friend" });
    setAddContactOpen(false);
    toast({ title: "Contact added", description: `${newContact.name} will be alerted on missed check-ins.` });
  }

  function removeContact(id: string) {
    setContacts(prev => prev.filter(c => c.id !== id));
  }

  function addCheckIn() {
    if (!newCheckIn.label) {
      toast({ title: "Missing label", description: "Give this check-in a name.", variant: "destructive" });
      return;
    }
    setCheckIns(prev => [...prev, { ...newCheckIn, id: crypto.randomUUID(), active: true, status: "pending" }]);
    setNewCheckIn({ label: "", time: "09:00", gracePeriodMins: 30 });
    toast({ title: "Check-in scheduled", description: `${newCheckIn.label} at ${newCheckIn.time}` });
  }

  function toggleCheckIn(id: string) {
    setCheckIns(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
  }

  function markCompleted(id: string) {
    setCheckIns(prev => prev.map(c => c.id === id ? { ...c, status: "completed" } : c));
    toast({ title: "Check-in complete", description: "Your trusted contacts will not be alerted." });
  }

  function removeCheckIn(id: string) {
    setCheckIns(prev => prev.filter(c => c.id !== id));
  }

  const emergency = EMERGENCY_NUMBERS[selectedRegion];

  return (
    <div className="space-y-6">
      {/* SOS Panel — always reachable */}
      <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
        <CardContent className="p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
            <div>
              <p className="font-semibold text-red-800 dark:text-red-300 text-sm">Emergency SOS</p>
              <p className="text-xs text-red-700 dark:text-red-400">Open emergency contacts and local numbers</p>
            </div>
          </div>
          <Dialog open={sosOpen} onOpenChange={setSosOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm" className="shrink-0">
                <PhoneCall className="h-4 w-4 mr-2" /> SOS
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-red-600">
                  <AlertTriangle className="h-5 w-5" /> Emergency Information
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label className="text-xs text-muted-foreground mb-1 block">Your current region</Label>
                  <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.keys(EMERGENCY_NUMBERS).map(r => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <a href={`tel:${emergency.police}`}>
                    <Button variant="outline" className="w-full border-red-300 text-red-700 hover:bg-red-50">
                      <Phone className="h-4 w-4 mr-2" /> Police {emergency.police}
                    </Button>
                  </a>
                  <a href={`tel:${emergency.ambulance}`}>
                    <Button variant="outline" className="w-full border-red-300 text-red-700 hover:bg-red-50">
                      <Phone className="h-4 w-4 mr-2" /> Ambulance {emergency.ambulance}
                    </Button>
                  </a>
                </div>
                {contacts.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Alert trusted contacts</p>
                    <div className="space-y-2">
                      {contacts.map(c => (
                        <a key={c.id} href={`tel:${c.contact}`}>
                          <Button variant="outline" className="w-full justify-start text-sm">
                            <Phone className="h-3 w-3 mr-2" /> {c.name} ({c.relationship})
                          </Button>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Location sharing */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" /> Location Sharing
          </CardTitle>
          <CardDescription>
            Controls how precisely your location is shared with trusted contacts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium">City-level sharing (default)</p>
              <p className="text-xs text-muted-foreground">Shows general area only — e.g. "Barcelona, Spain"</p>
            </div>
            <Switch
              checked={locationMode === "city"}
              onCheckedChange={v => setLocationMode(v ? "city" : "precise")}
            />
          </div>
          {locationMode === "precise" && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm text-amber-800 dark:text-amber-300 flex gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              Precise location is active. Only trusted contacts can see this. Turn off when not needed.
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Public community profile always shows city-level only. Exact location is never shared publicly.
          </p>
        </CardContent>
      </Card>

      {/* Trusted contacts */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" /> Trusted Contacts
              </CardTitle>
              <CardDescription>
                Alerted automatically if you miss a check-in
              </CardDescription>
            </div>
            <Dialog open={addContactOpen} onOpenChange={setAddContactOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <UserPlus className="h-4 w-4 mr-2" /> Add
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>Add trusted contact</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Name</Label>
                    <Input
                      placeholder="e.g. Mum"
                      value={newContact.name}
                      onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Phone or email</Label>
                    <Input
                      placeholder="+44 7700 900000 or name@email.com"
                      value={newContact.contact}
                      onChange={e => setNewContact(p => ({ ...p, contact: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Relationship</Label>
                    <Select
                      value={newContact.relationship}
                      onValueChange={v => setNewContact(p => ({ ...p, relationship: v }))}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {RELATIONSHIPS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full" onClick={addContact}>Add contact</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No trusted contacts yet. Add someone who should know you're safe.</p>
          ) : (
            <div className="space-y-2">
              {contacts.map(c => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.contact} · {c.relationship}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeContact(c.id)}>
                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Check-in scheduler */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" /> Check-in Schedule
          </CardTitle>
          <CardDescription>
            Missed check-ins prompt you first, then alert your trusted contacts after the grace period
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {checkIns.map(ci => (
              <div key={ci.id} className="flex items-center gap-3 rounded-lg border p-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{ci.label}</p>
                    <Badge
                      variant="outline"
                      className={
                        ci.status === "completed"
                          ? "border-green-300 text-green-700 text-xs"
                          : ci.status === "missed"
                          ? "border-red-300 text-red-700 text-xs"
                          : "text-xs"
                      }
                    >
                      {ci.status === "completed" ? "✓ Done" : ci.status === "missed" ? "Missed" : ci.time}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{ci.gracePeriodMins}min grace period</p>
                </div>
                <div className="flex items-center gap-1">
                  {ci.status === "pending" && ci.active && (
                    <Button variant="outline" size="sm" onClick={() => markCompleted(ci.id)}>
                      <CheckCircle2 className="h-3 w-3 mr-1" /> Check in
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => toggleCheckIn(ci.id)}>
                    {ci.active ? <Bell className="h-4 w-4 text-primary" /> : <BellOff className="h-4 w-4 text-muted-foreground" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => removeCheckIn(ci.id)}>
                    <X className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* New check-in form */}
          <div className="rounded-lg border border-dashed p-3 space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Schedule new check-in</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Label</Label>
                <Input
                  placeholder="e.g. After hiking"
                  value={newCheckIn.label}
                  onChange={e => setNewCheckIn(p => ({ ...p, label: e.target.value }))}
                />
              </div>
              <div>
                <Label className="text-xs">Time</Label>
                <Input
                  type="time"
                  value={newCheckIn.time}
                  onChange={e => setNewCheckIn(p => ({ ...p, time: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs">Grace period (minutes before alert)</Label>
              <Select
                value={String(newCheckIn.gracePeriodMins)}
                onValueChange={v => setNewCheckIn(p => ({ ...p, gracePeriodMins: Number(v) }))}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[15, 30, 60, 120].map(m => (
                    <SelectItem key={m} value={String(m)}>{m} minutes</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" onClick={addCheckIn} className="w-full">Add check-in</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
