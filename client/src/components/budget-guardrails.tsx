import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  DollarSign, AlertCircle, PiggyBank, TrendingUp,
  Plus, Trash2, Lock, Info, CheckCircle2
} from "lucide-react";

type Expense = {
  id: string;
  label: string;
  amount: number;
  category: "accommodation" | "transport" | "food" | "activity" | "emergency" | "other";
  isFixed: boolean;
  isNonNegotiable: boolean;
};

type Currency = "USD" | "EUR" | "GBP" | "AUD" | "THB";

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$", EUR: "€", GBP: "£", AUD: "A$", THB: "฿"
};

const CATEGORY_META: Record<Expense["category"], { label: string; icon: string }> = {
  accommodation: { label: "Accommodation", icon: "🏨" },
  transport: { label: "Transport", icon: "✈️" },
  food: { label: "Food & Drink", icon: "🍜" },
  activity: { label: "Activity", icon: "🎟️" },
  emergency: { label: "Emergency Fund", icon: "🛡️" },
  other: { label: "Other", icon: "📦" },
};

const SOLO_TAX_EXAMPLES = [
  { item: "Single room vs shared double", soloExtra: 40 },
  { item: "Private taxi vs split rideshare", soloExtra: 15 },
  { item: "Guided tour minimum charge", soloExtra: 25 },
];

export default function BudgetGuardrails() {
  const { toast } = useToast();
  const [totalBudget, setTotalBudget] = useState(1500);
  const [tripDays, setTripDays] = useState(10);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [emergencyReserve, setEmergencyReserve] = useState(150);
  const [alertThreshold, setAlertThreshold] = useState(80);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [showSoloTax, setShowSoloTax] = useState(false);

  const [expenses, setExpenses] = useState<Expense[]>([
    { id: "1", label: "Hostel (8 nights)", amount: 280, category: "accommodation", isFixed: true, isNonNegotiable: false },
    { id: "2", label: "Return flights", amount: 420, category: "transport", isFixed: true, isNonNegotiable: true },
    { id: "3", label: "Emergency buffer", amount: 150, category: "emergency", isFixed: true, isNonNegotiable: true },
  ]);

  const [newExpense, setNewExpense] = useState({
    label: "", amount: "", category: "food" as Expense["category"],
    isFixed: false, isNonNegotiable: false,
  });

  const sym = CURRENCY_SYMBOLS[currency];

  const totalSpent = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const fixedSpent = useMemo(() => expenses.filter(e => e.isFixed).reduce((s, e) => s + e.amount, 0), [expenses]);
  const flexibleSpent = useMemo(() => expenses.filter(e => !e.isFixed).reduce((s, e) => s + e.amount, 0), [expenses]);
  const spendableAfterFixed = totalBudget - fixedSpent - emergencyReserve;
  const remainingFlexible = spendableAfterFixed - flexibleSpent;
  const dailyAllowance = tripDays > 0 ? Math.max(0, remainingFlexible / tripDays) : 0;
  const budgetUsedPct = Math.min(100, Math.round((totalSpent / totalBudget) * 100));
  const isOverAlert = alertsEnabled && budgetUsedPct >= alertThreshold;
  const isOver = totalSpent > totalBudget;

  function addExpense() {
    const amount = parseFloat(newExpense.amount);
    if (!newExpense.label || isNaN(amount) || amount <= 0) {
      toast({ title: "Invalid entry", description: "Please add a label and a valid amount.", variant: "destructive" });
      return;
    }
    const added: Expense = { ...newExpense, amount, id: crypto.randomUUID() };
    setExpenses(prev => [...prev, added]);
    setNewExpense({ label: "", amount: "", category: "food", isFixed: false, isNonNegotiable: false });

    const newTotal = totalSpent + amount;
    const newPct = Math.round((newTotal / totalBudget) * 100);
    if (alertsEnabled && newPct >= alertThreshold) {
      toast({
        title: `Budget alert: ${newPct}% used`,
        description: `You've reached your ${alertThreshold}% threshold.`,
        variant: "destructive",
      });
    } else {
      toast({ title: "Expense added", description: `${sym}${amount.toFixed(2)} · ${CATEGORY_META[added.category].label}` });
    }
  }

  function removeExpense(id: string) {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }

  function toggleNonNegotiable(id: string) {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, isNonNegotiable: !e.isNonNegotiable } : e));
  }

  return (
    <div className="space-y-6">
      {/* Budget overview */}
      <Card className={isOverAlert ? "border-amber-300" : isOver ? "border-red-300" : ""}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <PiggyBank className="h-4 w-4 text-primary" /> Trip Budget Overview
            </CardTitle>
            <Select value={currency} onValueChange={v => setCurrency(v as Currency)}>
              <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {(Object.keys(CURRENCY_SYMBOLS) as Currency[]).map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">Total budget ({sym})</Label>
              <Input
                type="number"
                value={totalBudget}
                onChange={e => setTotalBudget(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Trip length (days)</Label>
              <Input
                type="number"
                value={tripDays}
                onChange={e => setTripDays(Number(e.target.value))}
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Budget used</span>
              <span className={isOver ? "text-red-600 font-semibold" : isOverAlert ? "text-amber-600 font-semibold" : "font-semibold"}>
                {sym}{totalSpent.toLocaleString()} / {sym}{totalBudget.toLocaleString()} ({budgetUsedPct}%)
              </span>
            </div>
            <Progress
              value={budgetUsedPct}
              className={isOver ? "[&>div]:bg-red-500" : isOverAlert ? "[&>div]:bg-amber-500" : ""}
            />
          </div>

          {(isOver || isOverAlert) && (
            <div className={`rounded-lg p-3 flex items-start gap-2 text-sm ${isOver ? "bg-red-50 border border-red-200 text-red-800 dark:bg-red-950/20 dark:text-red-300" : "bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:text-amber-300"}`}>
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              {isOver
                ? `You're ${sym}${(totalSpent - totalBudget).toFixed(0)} over budget.`
                : `Spending alert: ${budgetUsedPct}% of budget reached.`}
            </div>
          )}

          {/* Breakdown */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-muted/50 p-2">
              <p className="text-xs text-muted-foreground">Fixed costs</p>
              <p className="font-semibold text-sm">{sym}{fixedSpent.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-muted/50 p-2">
              <p className="text-xs text-muted-foreground">Emergency</p>
              <p className="font-semibold text-sm text-green-700 dark:text-green-400">{sym}{emergencyReserve.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-primary/10 p-2">
              <p className="text-xs text-muted-foreground">Daily allowance</p>
              <p className="font-semibold text-sm text-primary">{sym}{dailyAllowance.toFixed(0)}/day</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency reserve */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Lock className="h-4 w-4 text-green-600" /> Emergency Reserve
          </CardTitle>
          <CardDescription>Locked buffer — ~10% of budget recommended for solo travel</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3">
            <Input
              type="number"
              value={emergencyReserve}
              onChange={e => setEmergencyReserve(Number(e.target.value))}
              className="max-w-[120px]"
            />
            <span className="text-sm text-muted-foreground">{sym} locked reserve</span>
            <Badge variant="outline" className="text-green-700 border-green-300">
              {Math.round((emergencyReserve / totalBudget) * 100)}% of budget
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <p className="text-sm font-medium">Spend alerts</p>
              <p className="text-xs text-muted-foreground">Alert when budget is {alertThreshold}% used</p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={String(alertThreshold)} onValueChange={v => setAlertThreshold(Number(v))}>
                <SelectTrigger className="w-20 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[60, 70, 80, 90].map(t => (
                    <SelectItem key={t} value={String(t)}>{t}%</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Switch checked={alertsEnabled} onCheckedChange={setAlertsEnabled} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Solo tax explainer */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Info className="h-4 w-4 text-amber-500" /> Solo Tax Transparency
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowSoloTax(p => !p)}>
              {showSoloTax ? "Hide" : "Show"}
            </Button>
          </div>
          <CardDescription>Hidden extra costs of travelling alone vs sharing</CardDescription>
        </CardHeader>
        {showSoloTax && (
          <CardContent>
            <div className="space-y-2">
              {SOLO_TAX_EXAMPLES.map(ex => (
                <div key={ex.item} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                  <span className="text-muted-foreground">{ex.item}</span>
                  <Badge variant="outline" className="text-amber-700 border-amber-300">
                    +{sym}{ex.soloExtra}/day est.
                  </Badge>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              These are estimates to help plan your buffer. Actual costs vary by destination and season.
            </p>
          </CardContent>
        )}
      </Card>

      {/* Expense tracker */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Expenses
          </CardTitle>
          <CardDescription>Fixed costs are deducted first; flexible spend comes from your daily allowance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {expenses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-2">No expenses logged yet.</p>
          ) : (
            <div className="space-y-2">
              {expenses.map(e => (
                <div key={e.id} className="flex items-center gap-2 rounded-lg border p-2">
                  <span className="text-base">{CATEGORY_META[e.category].icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 flex-wrap">
                      <p className="text-sm font-medium truncate">{e.label}</p>
                      {e.isFixed && <Badge variant="secondary" className="text-xs">Fixed</Badge>}
                      {e.isNonNegotiable && (
                        <Badge variant="outline" className="text-xs border-primary text-primary flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5" /> Must-pay
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{CATEGORY_META[e.category].label}</p>
                  </div>
                  <p className="text-sm font-semibold shrink-0">{sym}{e.amount.toFixed(0)}</p>
                  <Button variant="ghost" size="icon" className="shrink-0 h-7 w-7" onClick={() => toggleNonNegotiable(e.id)}>
                    {e.isNonNegotiable ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </Button>
                  <Button variant="ghost" size="icon" className="shrink-0 h-7 w-7" onClick={() => removeExpense(e.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Add expense form */}
          <div className="rounded-lg border border-dashed p-3 space-y-3">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Add expense</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Description</Label>
                <Input
                  placeholder="e.g. Temple entrance"
                  value={newExpense.label}
                  onChange={e => setNewExpense(p => ({ ...p, label: e.target.value }))}
                />
              </div>
              <div>
                <Label className="text-xs">Amount ({sym})</Label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={newExpense.amount}
                  onChange={e => setNewExpense(p => ({ ...p, amount: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs">Category</Label>
                <Select
                  value={newExpense.category}
                  onValueChange={v => setNewExpense(p => ({ ...p, category: v as Expense["category"] }))}
                >
                  <SelectTrigger className="text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.keys(CATEGORY_META) as Expense["category"][]).map(c => (
                      <SelectItem key={c} value={c}>
                        {CATEGORY_META[c].icon} {CATEGORY_META[c].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1 pt-5">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <Switch
                    checked={newExpense.isFixed}
                    onCheckedChange={v => setNewExpense(p => ({ ...p, isFixed: v }))}
                    className="scale-75"
                  />
                  Fixed cost
                </label>
              </div>
            </div>
            <Button size="sm" className="w-full" onClick={addExpense}>
              <Plus className="h-4 w-4 mr-1" /> Add expense
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
