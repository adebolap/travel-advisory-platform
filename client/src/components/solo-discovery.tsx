import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Clock, DollarSign, Users, Accessibility, Search,
  RefreshCw, Bus, Star, Heart, HeartOff, Info
} from "lucide-react";

type Accessibility = "step-free" | "quiet" | "captioned" | "low-stimulation";
type SoloTag = "great-first-night" | "easy-to-meet" | "open-now" | "self-guided" | "women-friendly" | "small-group";

type Experience = {
  id: string;
  title: string;
  city: string;
  price: number;
  duration: string;
  cancellation: "free" | "partial" | "no-refund";
  language: string[];
  soloTags: SoloTag[];
  accessibilityTags: Accessibility[];
  safetyNote?: string;
  returnTransport: string;
  rating: number;
  reviewCount: number;
  category: string;
  openNow: boolean;
  image: string;
};

const SOLO_TAG_META: Record<SoloTag, { label: string; color: string }> = {
  "great-first-night": { label: "Great first night", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
  "easy-to-meet": { label: "Easy to meet people", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
  "open-now": { label: "Open now", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" },
  "self-guided": { label: "Self-guided", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  "women-friendly": { label: "Women-friendly", color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300" },
  "small-group": { label: "Small group", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
};

const ACCESS_TAG_META: Record<Accessibility, { label: string; icon: string }> = {
  "step-free": { label: "Step-free", icon: "♿" },
  "quiet": { label: "Quiet space", icon: "🔇" },
  "captioned": { label: "Captioned", icon: "CC" },
  "low-stimulation": { label: "Low stimulation", icon: "🧘" },
};

const CANCELLATION_META: Record<Experience["cancellation"], { label: string; color: string }> = {
  "free": { label: "Free cancellation", color: "text-green-700 dark:text-green-400" },
  "partial": { label: "Partial refund", color: "text-amber-700 dark:text-amber-400" },
  "no-refund": { label: "No refund", color: "text-red-700 dark:text-red-400" },
};

const SAMPLE_EXPERIENCES: Experience[] = [
  {
    id: "1",
    title: "Old Town Walking Tour (Small Group)",
    city: "Barcelona",
    price: 18,
    duration: "2.5h",
    cancellation: "free",
    language: ["English", "Spanish"],
    soloTags: ["great-first-night", "easy-to-meet", "small-group"],
    accessibilityTags: ["step-free"],
    safetyNote: "Group meets at main square in daylight. Guide is certified.",
    returnTransport: "Metro L4 – 5 min walk to Barceloneta",
    rating: 4.8,
    reviewCount: 312,
    category: "Walking Tour",
    openNow: true,
    image: "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=400&auto=format",
  },
  {
    id: "2",
    title: "Street Food Night Market",
    city: "Bangkok",
    price: 0,
    duration: "Self-paced",
    cancellation: "free",
    language: ["English", "Thai"],
    soloTags: ["easy-to-meet", "open-now", "self-guided"],
    accessibilityTags: ["step-free"],
    safetyNote: "Well-lit market. Busy evenings. Keep bags close in crowds.",
    returnTransport: "BTS Skytrain – Sala Daeng, 8 min walk",
    rating: 4.6,
    reviewCount: 820,
    category: "Food & Market",
    openNow: true,
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&auto=format",
  },
  {
    id: "3",
    title: "Sunrise Yoga at the Temple",
    city: "Ubud",
    price: 12,
    duration: "90 min",
    cancellation: "free",
    language: ["English"],
    soloTags: ["great-first-night", "women-friendly", "small-group"],
    accessibilityTags: ["quiet", "low-stimulation"],
    safetyNote: "Women-only session available on request. Provider is verified.",
    returnTransport: "Scooter rental nearby or arranged drop-off",
    rating: 4.9,
    reviewCount: 145,
    category: "Wellness",
    openNow: false,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&auto=format",
  },
  {
    id: "4",
    title: "Museum of Modern Art – Self-Guided Audio Tour",
    city: "New York",
    price: 25,
    duration: "2–3h",
    cancellation: "partial",
    language: ["English", "French", "Spanish", "Japanese"],
    soloTags: ["self-guided", "great-first-night"],
    accessibilityTags: ["step-free", "quiet", "captioned"],
    safetyNote: "Indoor, well-staffed venue. Lockers available at entrance.",
    returnTransport: "Subway E/M – 5th Ave, direct",
    rating: 4.7,
    reviewCount: 2100,
    category: "Culture",
    openNow: true,
    image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=400&auto=format",
  },
  {
    id: "5",
    title: "Hostel Social Night: Board Games & Tapas",
    city: "Lisbon",
    price: 8,
    duration: "3h",
    cancellation: "free",
    language: ["English"],
    soloTags: ["easy-to-meet", "great-first-night", "small-group"],
    accessibilityTags: [],
    safetyNote: "Hosted at a licensed hostel. Max 20 participants. All ages welcome.",
    returnTransport: "10 min walk to Rossio station",
    rating: 4.5,
    reviewCount: 67,
    category: "Social",
    openNow: false,
    image: "https://images.unsplash.com/photo-1529543544282-ea669407fca3?w=400&auto=format",
  },
  {
    id: "6",
    title: "Cooking Class: Authentic Pasta Making",
    city: "Rome",
    price: 55,
    duration: "3h",
    cancellation: "free",
    language: ["English", "Italian"],
    soloTags: ["easy-to-meet", "small-group", "women-friendly"],
    accessibilityTags: ["step-free"],
    safetyNote: "Home kitchen setting, host verified. Max 8 people.",
    returnTransport: "Bus 40/64 – Largo Argentina, 3 min walk",
    rating: 4.9,
    reviewCount: 198,
    category: "Food & Culture",
    openNow: false,
    image: "https://images.unsplash.com/photo-1556909211-36987daf7b4d?w=400&auto=format",
  },
];

const ALL = "all";

export default function SoloDiscovery() {
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState<SoloTag | "all">(ALL);
  const [filterCity, setFilterCity] = useState(ALL);
  const [filterBudget, setFilterBudget] = useState(ALL);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const cities = useMemo(() => [ALL, ...Array.from(new Set(SAMPLE_EXPERIENCES.map(e => e.city)))], []);

  const filtered = useMemo(() => {
    return SAMPLE_EXPERIENCES.filter(e => {
      if (search && !e.title.toLowerCase().includes(search.toLowerCase()) && !e.city.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterTag !== ALL && !e.soloTags.includes(filterTag)) return false;
      if (filterCity !== ALL && e.city !== filterCity) return false;
      if (filterBudget === "free" && e.price !== 0) return false;
      if (filterBudget === "under25" && e.price > 25) return false;
      if (filterBudget === "under60" && e.price > 60) return false;
      return true;
    });
  }, [search, filterTag, filterCity, filterBudget]);

  function toggleSave(id: string) {
    setSavedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function resetFilters() {
    setSearch("");
    setFilterTag(ALL);
    setFilterCity(ALL);
    setFilterBudget(ALL);
  }

  const hasActiveFilters = search || filterTag !== ALL || filterCity !== ALL || filterBudget !== ALL;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search experiences or cities…"
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={filterTag} onValueChange={v => setFilterTag(v as SoloTag | "all")}>
            <SelectTrigger className="w-44 h-8 text-xs"><SelectValue placeholder="Solo filter" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All experiences</SelectItem>
              {(Object.keys(SOLO_TAG_META) as SoloTag[]).map(t => (
                <SelectItem key={t} value={t}>{SOLO_TAG_META[t].label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterCity} onValueChange={setFilterCity}>
            <SelectTrigger className="w-36 h-8 text-xs"><SelectValue placeholder="City" /></SelectTrigger>
            <SelectContent>
              {cities.map(c => <SelectItem key={c} value={c}>{c === ALL ? "All cities" : c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterBudget} onValueChange={setFilterBudget}>
            <SelectTrigger className="w-36 h-8 text-xs"><SelectValue placeholder="Budget" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Any price</SelectItem>
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="under25">Under $25</SelectItem>
              <SelectItem value="under60">Under $60</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={resetFilters}>
              <RefreshCw className="h-3 w-3 mr-1" /> Reset
            </Button>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{filtered.length} experience{filtered.length !== 1 ? "s" : ""} found</p>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Search className="h-8 w-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No experiences match your filters.</p>
          <Button variant="link" size="sm" onClick={resetFilters}>Clear filters</Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map(exp => (
            <Card key={exp.id} className="overflow-hidden flex flex-col">
              <div className="relative h-36 bg-muted overflow-hidden">
                <img
                  src={exp.image}
                  alt={exp.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
                  <Badge className="bg-black/60 text-white text-xs border-0">{exp.category}</Badge>
                  {exp.openNow && (
                    <Badge className="bg-emerald-500 text-white text-xs border-0">Open now</Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-7 w-7 bg-black/40 hover:bg-black/60 text-white rounded-full"
                  onClick={() => toggleSave(exp.id)}
                  aria-label={savedIds.has(exp.id) ? "Unsave" : "Save"}
                >
                  {savedIds.has(exp.id)
                    ? <Heart className="h-4 w-4 fill-white" />
                    : <HeartOff className="h-4 w-4" />
                  }
                </Button>
              </div>

              <CardContent className="flex flex-col flex-1 p-3 gap-2">
                <div>
                  <h3 className="font-semibold text-sm leading-tight">{exp.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{exp.city} · {exp.language.join(" / ")}</p>
                </div>

                {/* Solo tags */}
                <div className="flex flex-wrap gap-1">
                  {exp.soloTags.map(tag => (
                    <span key={tag} className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${SOLO_TAG_META[tag].color}`}>
                      {SOLO_TAG_META[tag].label}
                    </span>
                  ))}
                </div>

                {/* Accessibility tags */}
                {exp.accessibilityTags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {exp.accessibilityTags.map(tag => (
                      <span key={tag} className="text-xs px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-0.5">
                        <Accessibility className="h-2.5 w-2.5" /> {ACCESS_TAG_META[tag].label}
                      </span>
                    ))}
                  </div>
                )}

                {/* Key facts row */}
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    {exp.price === 0 ? "Free" : `$${exp.price}`}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {exp.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {exp.rating} ({exp.reviewCount})
                  </span>
                  <span className={`flex items-center gap-1 ${CANCELLATION_META[exp.cancellation].color}`}>
                    {CANCELLATION_META[exp.cancellation].label}
                  </span>
                </div>

                {/* Return transport cue */}
                <div className="flex items-start gap-1 text-xs text-muted-foreground">
                  <Bus className="h-3 w-3 shrink-0 mt-0.5" />
                  <span>{exp.returnTransport}</span>
                </div>

                {/* Safety note */}
                {exp.safetyNote && (
                  <div className="flex items-start gap-1 rounded bg-muted/60 px-2 py-1 text-xs text-muted-foreground">
                    <Info className="h-3 w-3 shrink-0 mt-0.5 text-primary" />
                    <span>{exp.safetyNote}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
