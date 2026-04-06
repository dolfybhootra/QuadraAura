import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { SUBJECT_TOPICS, SUBJECT_COLORS } from "@/lib/topicData";
import SessionCard from "../components/SessionCard";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Sparkles, CheckCircle2, Trash2, X } from "lucide-react";
import { toast } from "sonner";

export default function RevisionPlanner() {
    const { user } = useAuth();
    const subjects = user?.subjects || ["Maths"];
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [weekOffset, setWeekOffset] = useState(0);
    const [showAddForm, setShowAddForm] = useState(false);
    const [selectedSession, setSelectedSession] = useState(null);
    const [form, setForm] = useState({
        subject: subjects[0],
        topic: "",
        scheduled_date: new Date().toISOString().split("T")[0],
        duration: 30,
    });

    useEffect(() => {
        loadSessions();
    }, []);

    const loadSessions = async () => {
        setLoading(true);
        const data = await base44.entities.PlannerSession.list("scheduled_date", 500);
        setSessions(data);
        setLoading(false);
    };

    // Week dates
    const getWeekDates = () => {
        const today = new Date();
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1) + weekOffset * 7);

        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            return d;
        });
    };

    const weekDates = getWeekDates();
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const getSessionsForDate = (date) => {
        const dateStr = date.toISOString().split("T")[0];
        return sessions.filter((s) => s.scheduled_date === dateStr);
    };

    const isToday = (date) => {
        const today = new Date().toISOString().split("T")[0];
        return date.toISOString().split("T")[0] === today;
    };

    const handleAdd = async () => {
        if (!form.topic) {
            toast.error("Please select a topic");
            return;
        }
        await base44.entities.PlannerSession.create({
            ...form,
            duration: parseInt(form.duration),
            completed: false,
            is_auto_scheduled: false,
        });
        toast.success("Session added");
        setShowAddForm(false);
        setForm({ subject: subjects[0], topic: "", scheduled_date: new Date().toISOString().split("T")[0], duration: 30 });
        await loadSessions();
    };

    const handleMarkDone = async (session) => {
        await base44.entities.PlannerSession.update(session.id, { completed: true });
        setSessions((prev) => prev.map((s) => (s.id === session.id ? { ...s, completed: true } : s)));
        toast.success("Session completed!");
    };

    const handleDelete = async (session) => {
        await base44.entities.PlannerSession.delete(session.id);
        setSessions((prev) => prev.filter((s) => s.id !== session.id));
        setSelectedSession(null);
        toast.success("Session deleted");
    };

    const handleReschedule = async (session, newDate) => {
        await base44.entities.PlannerSession.update(session.id, { scheduled_date: newDate });
        setSelectedSession(null);
        await loadSessions();
        toast.success("Session rescheduled");
    };

    const weekLabel = `${weekDates[0].toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    })} — ${weekDates[6].toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

    const topicsForSubject = SUBJECT_TOPICS[form.subject] || [];

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Revision Planner</h1>
                    <p className="text-muted-foreground text-sm mt-1">Plan and track your revision sessions</p>
                </div>
                <Button className="rounded-xl" onClick={() => setShowAddForm(true)}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Session
                </Button>
            </div>

            {/* Week navigation */}
            <div className="flex items-center justify-between bg-card border border-border rounded-xl px-4 py-3">
                <Button variant="ghost" size="icon" onClick={() => setWeekOffset((w) => w - 1)}>
                    <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="text-center">
                    <p className="text-sm font-semibold">{weekLabel}</p>
                    {weekOffset !== 0 && (
                        <button
                            onClick={() => setWeekOffset(0)}
                            className="text-xs text-primary hover:underline"
                        >
                            Back to this week
                        </button>
                    )}
                </div>
                <Button variant="ghost" size="icon" onClick={() => setWeekOffset((w) => w + 1)}>
                    <ChevronRight className="w-4 h-4" />
                </Button>
            </div>

            {/* Calendar grid */}
            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                    {weekDates.map((date, i) => {
                        const daySessions = getSessionsForDate(date);
                        const today = isToday(date);
                        return (
                            <div
                                key={i}
                                className={`bg-card border rounded-2xl p-3 min-h-[140px] transition-all ${today ? "border-primary shadow-sm" : "border-border"
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-medium text-muted-foreground">{dayNames[i]}</span>
                                    <span
                                        className={`text-sm font-bold ${today ? "bg-primary text-primary-foreground w-7 h-7 rounded-full flex items-center justify-center" : ""
                                            }`}
                                    >
                                        {date.getDate()}
                                    </span>
                                </div>
                                <div className="space-y-1.5">
                                    {daySessions.map((session) => {
                                        const colors = SUBJECT_COLORS[session.subject];
                                        return (
                                            <button
                                                key={session.id}
                                                onClick={() => setSelectedSession(session)}
                                                className={`w-full text-left p-2 rounded-lg text-xs transition-all ${session.completed
                                                        ? "bg-muted/50 line-through text-muted-foreground"
                                                        : `${colors?.light || "bg-primary/10"} ${colors?.text || "text-primary"} hover:shadow-sm`
                                                    }`}
                                            >
                                                <div className="flex items-center gap-1">
                                                    {session.is_auto_scheduled && (
                                                        <Sparkles className="w-2.5 h-2.5 flex-shrink-0" />
                                                    )}
                                                    {session.completed && (
                                                        <CheckCircle2 className="w-2.5 h-2.5 flex-shrink-0" />
                                                    )}
                                                    <span className="truncate font-medium">{session.topic}</span>
                                                </div>
                                                <span className="text-[10px] opacity-70">
                                                    {session.subject} · {session.duration}m
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* All sessions list (below calendar) */}
            <div>
                <h3 className="text-lg font-semibold mb-3">All Sessions This Week</h3>
                <div className="space-y-2">
                    {weekDates.flatMap((date) => getSessionsForDate(date)).length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center bg-card border border-border rounded-2xl">
                            No sessions this week
                        </p>
                    ) : (
                        weekDates
                            .flatMap((date) => getSessionsForDate(date))
                            .map((session) => (
                                <SessionCard key={session.id} session={session} onMarkDone={handleMarkDone} />
                            ))
                    )}
                </div>
            </div>

            {/* Add Session Modal */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">Add Session</h3>
                            <Button variant="ghost" size="icon" onClick={() => setShowAddForm(false)}>
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="space-y-3">
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Subject</label>
                                <select
                                    value={form.subject}
                                    onChange={(e) => setForm({ ...form, subject: e.target.value, topic: "" })}
                                    className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    {subjects.map((s) => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Topic</label>
                                <select
                                    value={form.topic}
                                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                                    className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="">Select topic...</option>
                                    {topicsForSubject.map((t) => (
                                        <option key={t.id} value={t.topic}>{t.topic}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Date</label>
                                <input
                                    type="date"
                                    value={form.scheduled_date}
                                    onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
                                    className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground">Duration (min)</label>
                                <input
                                    type="number"
                                    value={form.duration}
                                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                    min="10"
                                    max="180"
                                    className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                            </div>
                        </div>
                        <Button className="w-full rounded-xl" onClick={handleAdd}>
                            Add Session
                        </Button>
                    </div>
                </div>
            )}

            {/* Session detail modal */}
            {selectedSession && (
                <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-card rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold">{selectedSession.topic}</h3>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedSession(null)}>
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                        <div className="space-y-2 text-sm">
                            <p>
                                <span className="text-muted-foreground">Subject:</span> {selectedSession.subject}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Date:</span> {selectedSession.scheduled_date}
                            </p>
                            <p>
                                <span className="text-muted-foreground">Duration:</span>{" "}
                                {selectedSession.duration} minutes
                            </p>
                            {selectedSession.is_auto_scheduled && (
                                <p className="flex items-center gap-1 text-primary text-xs">
                                    <Sparkles className="w-3 h-3" /> Auto-scheduled by SM-2 algorithm
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="text-xs font-medium text-muted-foreground">Reschedule to</label>
                            <input
                                type="date"
                                defaultValue={selectedSession.scheduled_date}
                                onChange={(e) => handleReschedule(selectedSession, e.target.value)}
                                className="w-full bg-muted rounded-xl px-3 py-2.5 text-sm mt-1 focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                        <div className="flex gap-2">
                            {!selectedSession.completed && (
                                <Button
                                    className="flex-1 rounded-xl"
                                    onClick={() => {
                                        handleMarkDone(selectedSession);
                                        setSelectedSession(null);
                                    }}
                                >
                                    <CheckCircle2 className="w-4 h-4 mr-1" /> Mark Done
                                </Button>
                            )}
                            <Button
                                variant="destructive"
                                className="rounded-xl"
                                onClick={() => handleDelete(selectedSession)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}