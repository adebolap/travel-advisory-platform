import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import {
  Lock, Globe, Users, Eye, EyeOff, Mail, Trash2,
  Bell, Shield, CheckCircle2, AlertCircle
} from "lucide-react";

type TripVisibility = "private" | "trusted" | "community";
type IdentityDisclosure = "none" | "first-name" | "full";

const VISIBILITY_OPTIONS: { value: TripVisibility; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: "private",
    label: "Private",
    desc: "Only you can see your trips and itinerary",
    icon: <Lock className="h-4 w-4 text-slate-600" />,
  },
  {
    value: "trusted",
    label: "Trusted contacts",
    desc: "Visible to contacts you have explicitly added",
    icon: <Users className="h-4 w-4 text-blue-600" />,
  },
  {
    value: "community",
    label: "Community (city-level only)",
    desc: "Community sees your destination city and travel dates — never your exact location",
    icon: <Globe className="h-4 w-4 text-green-600" />,
  },
];

const PERMISSION_ITEMS = [
  { id: "location", label: "Location access", desc: "Used for safety check-ins and local recommendations", sensitive: true },
  { id: "email", label: "Email inbox (itinerary parsing)", desc: "Forward bookings instead — inbox access is never required", sensitive: true },
  { id: "notifications", label: "Check-in reminders", desc: "Push notifications for scheduled safety check-ins", sensitive: false },
  { id: "contacts", label: "Phone contacts", desc: "Used to quickly add trusted contacts from your address book", sensitive: false },
];

export default function PrivacyControls() {
  const { toast } = useToast();
  const [tripVisibility, setTripVisibility] = useState<TripVisibility>("private");
  const [identityDisclosure, setIdentityDisclosure] = useState<IdentityDisclosure>("first-name");
  const [permissions, setPermissions] = useState<Record<string, boolean>>({
    location: false,
    email: false,
    notifications: true,
    contacts: false,
  });
  const [socialOptIn, setSocialOptIn] = useState(false);
  const [photoVerified, setPhotoVerified] = useState(false);
  const [readNotices, setReadNotices] = useState<Set<string>>(new Set());

  function togglePermission(id: string) {
    setPermissions(prev => ({ ...prev, [id]: !prev[id] }));
    toast({
      title: permissions[id] ? "Permission revoked" : "Permission granted",
      description: `${id} access has been ${permissions[id] ? "disabled" : "enabled"}.`,
    });
  }

  function saveVisibility(v: TripVisibility) {
    setTripVisibility(v);
    const opt = VISIBILITY_OPTIONS.find(o => o.value === v)!;
    toast({ title: "Visibility updated", description: opt.desc });
  }

  function deleteAccount() {
    toast({
      title: "Delete account",
      description: "In a production app this would trigger a confirmed data deletion flow.",
      variant: "destructive",
    });
  }

  function markNoticeRead(id: string) {
    setReadNotices(prev => new Set([...prev, id]));
  }

  return (
    <div className="space-y-6">
      {/* Trip visibility */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" /> Trip Visibility
          </CardTitle>
          <CardDescription>
            Controls who can see your trips, plans and travel dates. Exact location is never shared publicly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={tripVisibility}
            onValueChange={v => saveVisibility(v as TripVisibility)}
            className="space-y-2"
          >
            {VISIBILITY_OPTIONS.map(opt => (
              <label
                key={opt.value}
                htmlFor={opt.value}
                className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                  tripVisibility === opt.value
                    ? "border-primary bg-primary/5"
                    : "hover:bg-muted/50"
                }`}
              >
                <RadioGroupItem value={opt.value} id={opt.value} className="mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {opt.icon}
                    <span className="text-sm font-medium">{opt.label}</span>
                    {opt.value === "private" && (
                      <Badge variant="secondary" className="text-xs">Default</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                </div>
              </label>
            ))}
          </RadioGroup>
          {tripVisibility === "community" && (
            <div className="mt-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 p-3 text-xs text-blue-800 dark:text-blue-300 flex gap-2">
              <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              Your precise location, accommodation address and contact details remain completely private. The community only sees your city and general travel window.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Identity disclosure */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" /> Social Identity
          </CardTitle>
          <CardDescription>
            Controls how much of your identity is visible to other community members
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={identityDisclosure}
            onValueChange={v => setIdentityDisclosure(v as IdentityDisclosure)}
            className="space-y-2"
          >
            {[
              { value: "none", label: "Anonymous", desc: "Show only a generated traveller ID" },
              { value: "first-name", label: "First name only", desc: "e.g. 'Maya from London'" },
              { value: "full", label: "Full name", desc: "Your full display name visible to community" },
            ].map(opt => (
              <label
                key={opt.value}
                htmlFor={`id-${opt.value}`}
                className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                  identityDisclosure === opt.value ? "border-primary bg-primary/5" : "hover:bg-muted/50"
                }`}
              >
                <RadioGroupItem value={opt.value} id={`id-${opt.value}`} className="mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{opt.label}</span>
                    {opt.value === "first-name" && (
                      <Badge variant="secondary" className="text-xs">Default</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
                </div>
              </label>
            ))}
          </RadioGroup>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium">Photo verification</p>
              <p className="text-xs text-muted-foreground">Adds a verification badge; your photo is never publicly indexed</p>
            </div>
            <Switch checked={photoVerified} onCheckedChange={setPhotoVerified} />
          </div>
        </CardContent>
      </Card>

      {/* Social preferences */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" /> Social Discovery
          </CardTitle>
          <CardDescription>
            Whether other solo travellers in the same city can see you as a potential connection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium">Appear in city discovery</p>
              <p className="text-xs text-muted-foreground">
                Other travellers can see you're in the same city and request to join events together
              </p>
            </div>
            <Switch checked={socialOptIn} onCheckedChange={setSocialOptIn} />
          </div>
          {socialOptIn && (
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-300 flex gap-2">
              <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              You can block any user from your profile or event screen at any time. Blocked users cannot message or see you.
            </div>
          )}
        </CardContent>
      </Card>

      {/* App permissions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary" /> App Permissions
          </CardTitle>
          <CardDescription>
            Every sensitive permission is contextual and revocable. None are required at install.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {PERMISSION_ITEMS.map(item => (
            <div key={item.id} className="flex items-start justify-between rounded-lg border p-3 gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{item.label}</p>
                  {item.sensitive && (
                    <Badge variant="outline" className="text-xs border-amber-300 text-amber-700">Sensitive</Badge>
                  )}
                  {permissions[item.id] && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
              <Switch
                checked={permissions[item.id]}
                onCheckedChange={() => togglePermission(item.id)}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Privacy notices */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" /> Privacy Notices
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { id: "location-notice", title: "Location data", body: "Location is only used when you explicitly grant access for safety check-ins or local recommendations. It is never shared without your consent." },
            { id: "social-notice", title: "Community data", body: "If you enable social discovery, only your city and travel window are visible. No accommodation details, exact address, or contact information is ever shared." },
            { id: "data-retention", title: "Data retention", body: "Your trip data, contacts and check-in history are stored only for you. You can export or delete all data at any time from your account settings." },
          ].map(n => (
            <div key={n.id} className={`rounded-lg border p-3 text-sm ${readNotices.has(n.id) ? "opacity-60" : ""}`}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{n.title}</p>
                {!readNotices.has(n.id) ? (
                  <Button variant="ghost" size="sm" className="text-xs h-6" onClick={() => markNoticeRead(n.id)}>
                    Mark read
                  </Button>
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{n.body}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-red-700 dark:text-red-400">
            <EyeOff className="h-4 w-4" /> Account & Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-red-200 dark:border-red-900 p-3">
            <div>
              <p className="text-sm font-medium">Delete account and all data</p>
              <p className="text-xs text-muted-foreground">Permanently removes your profile, trips, contacts and preferences</p>
            </div>
            <Button variant="destructive" size="sm" onClick={deleteAccount}>
              <Trash2 className="h-4 w-4 mr-1" /> Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
