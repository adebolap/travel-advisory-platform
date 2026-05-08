import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Shield, DollarSign, Compass, Lock,
  CheckCircle2, ArrowRight, User, Sparkles
} from "lucide-react";
import SafetyCheckin from "@/components/safety-checkin";
import BudgetGuardrails from "@/components/budget-guardrails";
import SoloDiscovery from "@/components/solo-discovery";
import PrivacyControls from "@/components/privacy-controls";

type Persona = "explorer" | "comfort" | null;

const PERSONAS = [
  {
    id: "explorer" as Persona,
    label: "Young Explorer",
    desc: "Flexible, budget-conscious, open to meeting people",
    emoji: "🎒",
    highlights: ["Hostel socials", "Budget alerts", "Event-first matching"],
  },
  {
    id: "comfort" as Persona,
    label: "Comfort Traveller",
    desc: "Safety-first, values accessibility and predictability",
    emoji: "🧳",
    highlights: ["Accessibility filters", "Trusted contacts", "Privacy-first defaults"],
  },
];

const MVP_FEATURES = [
  {
    tab: "safety",
    icon: <Shield className="h-5 w-5 text-blue-600" />,
    title: "Safety & Check-ins",
    desc: "Trusted contacts, scheduled check-ins, and a 2-tap SOS panel.",
    acceptanceCriteria: [
      "Schedule check-ins by time or activity",
      "Missed check-in alerts trusted contact after grace period",
      "SOS panel reachable in ≤2 taps",
      "Choose coarse or precise location for trusted sharing",
    ],
  },
  {
    tab: "budget",
    icon: <DollarSign className="h-5 w-5 text-green-600" />,
    title: "Budget Guardrails",
    desc: "Fixed costs, daily allowance, emergency reserve, solo-tax transparency.",
    acceptanceCriteria: [
      "Set trip budget and emergency reserve",
      "Separates fixed vs flexible spend",
      "Overspend alerts at user-defined threshold",
      "Mark non-negotiable experiences",
    ],
  },
  {
    tab: "discover",
    icon: <Compass className="h-5 w-5 text-purple-600" />,
    title: "Solo-friendly Discovery",
    desc: "Experiences tagged for solo suitability, safety, and accessibility.",
    acceptanceCriteria: [
      "Cards show price, duration, cancellation, safety note",
      "Filters: open-now, good for first night, easy to meet people",
      "Accessibility tags on all cards",
      "Return-transport cue on every card",
    ],
  },
  {
    tab: "privacy",
    icon: <Lock className="h-5 w-5 text-slate-600" />,
    title: "Privacy & Trust",
    desc: "Trip visibility controls, identity disclosure, and permission management.",
    acceptanceCriteria: [
      "Private / Trusted / Community-city-only visibility",
      "Exact public location off by default",
      "Every permission is contextual and revocable",
      "Account/data deletion available in-app",
    ],
  },
];

export default function SoloHub() {
  const [persona, setPersona] = useState<Persona>(null);
  const [activeTab, setActiveTab] = useState("safety");

  const defaultTab = persona === "comfort" ? "safety" : "discover";

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent" />
        <div className="container mx-auto px-4 py-10 md:py-14 relative">
          <div className="flex items-start gap-3 mb-3">
            <Sparkles className="h-6 w-6 text-primary mt-1" />
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Solo Travel Hub</h1>
              <p className="text-muted-foreground mt-1 max-w-xl">
                Your private control layer — plan safely, move freely, connect on your terms.
              </p>
            </div>
          </div>

          {/* Persona selector */}
          {!persona ? (
            <div className="mt-6">
              <p className="text-sm font-medium mb-3">How do you travel solo?</p>
              <div className="flex flex-wrap gap-3">
                {PERSONAS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => { setPersona(p.id); setActiveTab(p.id === "comfort" ? "safety" : "discover"); }}
                    className="flex items-center gap-3 rounded-xl border bg-card hover:border-primary hover:bg-primary/5 p-3 text-left transition-colors max-w-xs"
                  >
                    <span className="text-2xl">{p.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold">{p.label}</p>
                      <p className="text-xs text-muted-foreground">{p.desc}</p>
                    </div>
                  </button>
                ))}
                <button
                  onClick={() => { setPersona("explorer"); setActiveTab("discover"); }}
                  className="flex items-center gap-3 rounded-xl border bg-card hover:border-primary hover:bg-primary/5 p-3 text-left transition-colors"
                >
                  <span className="text-2xl">⚡</span>
                  <div>
                    <p className="text-sm font-semibold">Skip onboarding</p>
                    <p className="text-xs text-muted-foreground">Jump straight in</p>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-3 flex-wrap">
              <Badge variant="secondary" className="gap-1.5">
                <User className="h-3 w-3" />
                {PERSONAS.find(p => p.id === persona)?.label ?? "Explorer"}
              </Badge>
              {PERSONAS.find(p => p.id === persona)?.highlights.map(h => (
                <Badge key={h} variant="outline" className="text-xs flex items-center gap-1">
                  <CheckCircle2 className="h-2.5 w-2.5 text-green-600" /> {h}
                </Badge>
              ))}
              <Button variant="ghost" size="sm" className="text-xs h-6" onClick={() => setPersona(null)}>
                Change
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Feature overview cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {MVP_FEATURES.map(f => (
            <button
              key={f.tab}
              onClick={() => setActiveTab(f.tab)}
              className={`text-left rounded-xl border p-3 transition-colors ${
                activeTab === f.tab
                  ? "border-primary bg-primary/5"
                  : "hover:border-primary/50 hover:bg-muted/50"
              }`}
            >
              <div className="mb-2">{f.icon}</div>
              <p className="text-sm font-semibold leading-tight">{f.title}</p>
              <p className="text-xs text-muted-foreground mt-1 hidden md:block">{f.desc}</p>
            </button>
          ))}
        </div>

        {/* Main tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 w-full md:w-auto mb-6">
            <TabsTrigger value="safety" className="text-xs md:text-sm">
              <Shield className="h-3.5 w-3.5 mr-1.5" /> Safety
            </TabsTrigger>
            <TabsTrigger value="budget" className="text-xs md:text-sm">
              <DollarSign className="h-3.5 w-3.5 mr-1.5" /> Budget
            </TabsTrigger>
            <TabsTrigger value="discover" className="text-xs md:text-sm">
              <Compass className="h-3.5 w-3.5 mr-1.5" /> Discover
            </TabsTrigger>
            <TabsTrigger value="privacy" className="text-xs md:text-sm">
              <Lock className="h-3.5 w-3.5 mr-1.5" /> Privacy
            </TabsTrigger>
          </TabsList>

          {/* Acceptance criteria callout per tab */}
          {MVP_FEATURES.map(f => (
            <TabsContent key={f.tab} value={f.tab}>
              <div className="mb-4 rounded-xl border bg-muted/30 p-3">
                <div className="flex items-center gap-2 mb-2">
                  {f.icon}
                  <span className="text-sm font-semibold">{f.title}</span>
                </div>
                <ul className="grid sm:grid-cols-2 gap-1">
                  {f.acceptanceCriteria.map(c => (
                    <li key={c} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3 w-3 text-green-600 shrink-0 mt-0.5" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>

              {f.tab === "safety" && <SafetyCheckin />}
              {f.tab === "budget" && <BudgetGuardrails />}
              {f.tab === "discover" && <SoloDiscovery />}
              {f.tab === "privacy" && <PrivacyControls />}
            </TabsContent>
          ))}
        </Tabs>

        {/* Bottom CTA */}
        <div className="mt-10 rounded-xl border bg-gradient-to-r from-primary/5 to-purple-500/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Ready to plan your trip?</p>
            <p className="text-sm text-muted-foreground">Open the full trip planner to add bookings, dates and a destination.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/explore">
              <Button variant="outline" size="sm">
                <Compass className="h-4 w-4 mr-2" /> Explore Destinations
              </Button>
            </Link>
            <Link href="/">
              <Button size="sm">
                Plan a Trip <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
