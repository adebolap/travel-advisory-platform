import { useEffect, useMemo, useState } from "react";
import { Search, Bookmark, BookmarkCheck, CalendarRange, MapPinned, Grid3X3, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type BudgetLevel = "Backpacker" | "Mid" | "Premium";
type SafetyLevel = "Low" | "Medium" | "High";
type EventType = "Festival" | "Food" | "Cultural" | "Music";

type Destination = {
  id: string;
  name: string;
  city: string;
  country: string;
  image: string;
  bestMonths: string[];
  eventsThisMonth: number;
  budget: BudgetLevel;
  safeSoloScore: SafetyLevel;
  avgDailyBudget: number;
  seasonInsight: string;
  lat: number;
  lng: number;
  tags: string[];
};

type CityEvents = {
  destinationId: string;
  events: {
    title: string;
    type: EventType;
    date: string;
  }[];
};

const ALL_FILTER = "all";
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const EVENT_TYPE_ICON: Record<EventType, string> = {
  Festival: "🎉",
  Food: "🍜",
  Cultural: "🏛️",
  Music: "🎵",
};

const budgetMeta: Record<BudgetLevel, { icon: string; tone: string }> = {
  Backpacker: { icon: "🎒", tone: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  Mid: { icon: "🧳", tone: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  Premium: { icon: "💎", tone: "bg-purple-500/15 text-purple-700 dark:text-purple-300" },
};

export default function Explore() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [eventsByCity, setEventsByCity] = useState<Record<string, CityEvents["events"]>>({});
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState<string>(ALL_FILTER);
  const [selectedBudget, setSelectedBudget] = useState<string>(ALL_FILTER);
  const [selectedEventType, setSelectedEventType] = useState<string>(ALL_FILTER);
  const [selectedSafety, setSelectedSafety] = useState<string>(ALL_FILTER);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"relevance" | "events" | "budget">("relevance");

  const [savedDestinationIds, setSavedDestinationIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  useEffect(() => {
    const bootstrapExploreData = async () => {
      try {
        setLoading(true);
        const [destinationResponse, eventsResponse] = await Promise.all([
          fetch("/data/destinations.json"),
          fetch("/data/events.json"),
        ]);

        const destinationPayload: Destination[] = await destinationResponse.json();
        const eventsPayload: CityEvents[] = await eventsResponse.json();

        setDestinations(destinationPayload);
        setEventsByCity(
          eventsPayload.reduce<Record<string, CityEvents["events"]>>((acc, record) => {
            acc[record.destinationId] = record.events;
            return acc;
          }, {}),
        );
      } finally {
        setLoading(false);
      }
    };

    bootstrapExploreData();
  }, []);

  useEffect(() => {
    const storedValue = localStorage.getItem("savedExploreDestinations");
    if (storedValue) {
      setSavedDestinationIds(JSON.parse(storedValue));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("savedExploreDestinations", JSON.stringify(savedDestinationIds));
  }, [savedDestinationIds]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) {
      return destinations.slice(0, 6);
    }

    return destinations.filter((destination) =>
      `${destination.city} ${destination.country}`.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, destinations]);

  const filteredDestinations = useMemo(() => {
    let filtered = destinations.filter((destination) => {
      const topEvents = eventsByCity[destination.id] ?? [];
      const monthMatch = selectedMonth === ALL_FILTER || destination.bestMonths.includes(selectedMonth);
      const budgetMatch = selectedBudget === ALL_FILTER || destination.budget === selectedBudget;
      const safetyMatch = selectedSafety === ALL_FILTER || destination.safeSoloScore === selectedSafety;
      const eventTypeMatch =
        selectedEventType === ALL_FILTER || topEvents.some((event) => event.type === selectedEventType);
      const searchMatch =
        !searchQuery.trim() ||
        `${destination.name} ${destination.country} ${destination.tags.join(" ")}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      return monthMatch && budgetMatch && eventTypeMatch && safetyMatch && searchMatch;
    });

    if (sortBy === "events") {
      filtered = [...filtered].sort((a, b) => b.eventsThisMonth - a.eventsThisMonth);
    }

    if (sortBy === "budget") {
      filtered = [...filtered].sort((a, b) => a.avgDailyBudget - b.avgDailyBudget);
    }

    return filtered;
  }, [destinations, eventsByCity, selectedMonth, selectedBudget, selectedEventType, selectedSafety, searchQuery, sortBy]);

  const savedDestinations = useMemo(
    () => destinations.filter((destination) => savedDestinationIds.includes(destination.id)),
    [destinations, savedDestinationIds],
  );

  const toggleSaved = (destinationId: string) => {
    setSavedDestinationIds((prev) =>
      prev.includes(destinationId)
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId],
    );
  };

  const minLat = -40;
  const maxLat = 70;
  const minLng = -130;
  const maxLng = 150;

  return (
    <div className="container mx-auto px-4 py-6 space-y-6 md:space-y-8">
      <section className="rounded-2xl border bg-gradient-to-r from-primary/10 via-background to-sky-500/10 p-5 md:p-8">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-primary">Solo Travel Discovery Hub</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Find your next unforgettable solo trip</h1>
          <p className="text-muted-foreground max-w-3xl">
            Explore destinations by season, budget, event energy, and solo-safety confidence.
            Save favorites and compare the vibe before you book.
          </p>
        </div>
      </section>

      <section className="sticky top-2 z-20 rounded-2xl border bg-background/95 backdrop-blur p-4 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search cities, countries, or vibes"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-9"
            />
            {searchQuery.trim() && suggestions.length > 0 && (
              <div className="absolute z-30 mt-1 w-full rounded-xl border bg-background shadow-lg p-2">
                {suggestions.slice(0, 5).map((destination) => (
                  <button
                    key={destination.id}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted"
                    onClick={() => setSearchQuery(destination.city)}
                  >
                    <p className="font-medium">{destination.city}</p>
                    <p className="text-xs text-muted-foreground">
                      Best time: {destination.bestMonths.slice(0, 2).join(" & ")}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              onClick={() => setViewMode("grid")}
              size="sm"
            >
              <Grid3X3 className="w-4 h-4 mr-2" /> Grid
            </Button>
            <Button
              variant={viewMode === "map" ? "default" : "outline"}
              onClick={() => setViewMode("map")}
              size="sm"
            >
              <MapPinned className="w-4 h-4 mr-2" /> Map
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary" size="sm">
                  <BookmarkCheck className="w-4 h-4 mr-2" /> Saved ({savedDestinationIds.length})
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Saved Destinations</DialogTitle>
                  <DialogDescription>Your shortlisted solo-trip ideas.</DialogDescription>
                </DialogHeader>
                <div className="space-y-3 max-h-[60vh] overflow-auto pr-1">
                  {savedDestinations.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No destinations saved yet.</p>
                  ) : (
                    savedDestinations.map((destination) => (
                      <div key={destination.id} className="rounded-lg border p-3">
                        <p className="font-medium">{destination.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Best months: {destination.bestMonths.join(", ")}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger><SelectValue placeholder="Travel month" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>Any month</SelectItem>
              {MONTHS.map((month) => <SelectItem key={month} value={month}>{month}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={selectedBudget} onValueChange={setSelectedBudget}>
            <SelectTrigger><SelectValue placeholder="Budget" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>Any budget</SelectItem>
              <SelectItem value="Backpacker">Backpacker</SelectItem>
              <SelectItem value="Mid">Mid</SelectItem>
              <SelectItem value="Premium">Premium</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedEventType} onValueChange={setSelectedEventType}>
            <SelectTrigger><SelectValue placeholder="Event type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>Any event</SelectItem>
              <SelectItem value="Festival">Festival</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Cultural">Cultural</SelectItem>
              <SelectItem value="Music">Music</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedSafety} onValueChange={setSelectedSafety}>
            <SelectTrigger><SelectValue placeholder="Safety level" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_FILTER}>All scores</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="High">High</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(value: "relevance" | "events" | "budget") => setSortBy(value)}>
            <SelectTrigger><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Sort: Relevance</SelectItem>
              <SelectItem value="events">Sort: Most events</SelectItem>
              <SelectItem value="budget">Sort: Lowest budget/day</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>

      {viewMode === "map" ? (
        <section className="rounded-2xl border p-4 md:p-6 bg-card">
          <div className="flex items-center gap-2 mb-3">
            <MapPinned className="w-4 h-4 text-primary" />
            <p className="font-semibold">Map View Preview</p>
          </div>
          <p className="text-sm text-muted-foreground mb-4">Hover a marker to preview city highlights.</p>
          <div className="relative overflow-hidden rounded-xl border h-[440px] bg-gradient-to-b from-sky-200/50 to-blue-50 dark:from-slate-900 dark:to-slate-950">
            {filteredDestinations.map((destination) => {
              const x = ((destination.lng - minLng) / (maxLng - minLng)) * 100;
              const y = 100 - ((destination.lat - minLat) / (maxLat - minLat)) * 100;

              return (
                <div
                  key={destination.id}
                  className="absolute group"
                  style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
                >
                  <div className="h-3 w-3 rounded-full bg-primary ring-4 ring-primary/20 animate-pulse" />
                  <div className="hidden group-hover:block absolute left-4 -top-3 w-52 rounded-lg border bg-background shadow-lg p-2 text-xs">
                    <p className="font-semibold">{destination.city}</p>
                    <p className="text-muted-foreground">{destination.eventsThisMonth} events this month</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section>
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading destination intelligence...</div>
          ) : filteredDestinations.length === 0 ? (
            <div className="rounded-xl border p-6 text-center text-muted-foreground">No destinations match your current filters.</div>
          ) : (
            <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
              {filteredDestinations.map((destination, index) => {
                const eventPreview = (eventsByCity[destination.id] ?? []).slice(0, 3);
                const isSaved = savedDestinationIds.includes(destination.id);
                const budget = budgetMeta[destination.budget];

                return (
                  <Card
                    key={destination.id}
                    className="group overflow-hidden rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-300"
                    style={{ animation: "fadeInUp 400ms ease both", animationDelay: `${index * 80}ms` }}
                  >
                    <div className="relative">
                      <img
                        src={destination.image}
                        alt={destination.name}
                        loading="lazy"
                        className="h-52 w-full object-cover"
                      />
                      <button
                        aria-label={`Save ${destination.name}`}
                        onClick={() => toggleSaved(destination.id)}
                        className="absolute top-3 right-3 rounded-full bg-background/90 p-2 border"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
                      </button>

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white">
                        <p className="font-semibold text-lg">{destination.name}</p>
                        <p className="text-xs text-white/85">Best months: {destination.bestMonths.slice(0, 2).join(" • ")}</p>
                      </div>

                      <div className="absolute inset-0 hidden group-hover:flex items-center justify-center bg-black/55 p-4 text-center text-white transition-opacity">
                        <div>
                          <p className="font-semibold">{destination.seasonInsight}</p>
                          <p className="text-sm mt-1">{destination.eventsThisMonth} events • €{destination.avgDailyBudget}/day avg</p>
                        </div>
                      </div>
                    </div>

                    <CardContent className="p-4 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="gap-1">
                          <CalendarRange className="w-3 h-3" /> {destination.eventsThisMonth} events
                        </Badge>
                        <Badge className={budget.tone}>{budget.icon} {destination.budget}</Badge>
                        <Badge variant="outline">Solo score: {destination.safeSoloScore}</Badge>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium flex items-center gap-1"><Sparkles className="w-4 h-4 text-primary" /> Top events</p>
                        {eventPreview.map((event) => (
                          <div key={`${destination.id}-${event.title}`} className="flex justify-between text-sm rounded-md border p-2">
                            <span>{EVENT_TYPE_ICON[event.type]} {event.title}</span>
                            <span className="text-muted-foreground">{event.date}</span>
                          </div>
                        ))}
                        <Button variant="link" className="h-auto p-0 text-xs">More events →</Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      <style>{`@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px) scale(.98);} to { opacity: 1; transform: translateY(0) scale(1);} }`}</style>
    </div>
  );
}
