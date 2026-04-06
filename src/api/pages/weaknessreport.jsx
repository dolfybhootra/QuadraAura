import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import SubjectTabs from "../components/SubjectTabs";
import { SUBJECT_TOPICS } from "@/lib/topicData";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts";
import { AlertTriangle, Calendar, TrendingUp, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function WeaknessReport() {
    const { user } = useAuth();
    const subjects = user?.subjects || ["Maths"];
    const [selected, setSelected] = useState(subjects[0]);
    const [performances, setPerformances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [scheduling, setScheduling] = useState(null);

    useEffect(() => {
        loadPerformances();
    }, []);

    const loadPerformances = async () => {
        setLoading(true);
        const data = await base44.entities.Performance.list("-updated_date", 500);
        setPerformances(data);
        setLoading(false);
    };

    const subjectPerfs = performances.filter((p) => p.subject === selected);
    const topics = SUBJECT_TOPICS[selected] || [];

    const chartData = topics.map((t) => {
        const perf = subjectPerfs.find((p) => p.topic_id === t.id);
        return {
            name: t.topic.length > 20 ? t.topic.substring(0, 18) + "…" : t.topic,
            fullName: t.topic,
            score: perf?.average_score || 0,
            topicId: t.id,
        };
    });

    const getColor = (score) => {
        if (score === 0) return "hsl(var(--muted-foreground) / 0.2)";
        if (score < 40) return "#ef4444";
        if (score < 70) return "#f59e0b";
        return "#22c55e";
    };

    const weakTopics = subjectPerfs.filter((p) => (p.average_score || 0) < 40);

    const handleScheduleRevision = async (perf) => {
        setScheduling(perf.topic_id);
        const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
        await base44.entities.PlannerSession.create({
            subject: selected,
            topic: perf.topic,
            scheduled_date: tomorrow,
            duration: 30,
            completed: false,
            is_auto_scheduled: false,
        });
        toast.success(`Revision scheduled for ${perf.topic}`);
        setScheduling(null);
    };

    // Log score for a topic (for demo / testing)
    const [showScoreForm, setShowScoreForm] = useState(false);
    const [scoreForm, setScoreForm] = useState({ topicId: "", score: "" });

    const handleLogScore = async () => {
        const topic = topics.find((t) => t.id === scoreForm.topicId);
        if (!topic || !scoreForm.score) return;

        const score = parseInt(scoreForm.score);
        const existing = performances.find(
            (p) => p.subject === selected && p.topic_id === scoreForm.topicId
        );

        if (existing) {
            const newScores = [...(existing.scores || []), { score, date: new Date().toISOString() }];
            const avg = Math.round(newScores.reduce((a, b) => a + b.score, 0) / newScores.length);
            await base44.entities.Performance.update(existing.id, {
                scores: newScores,
                average_score: avg,
                last_attempted: new Date().toISOString(),
            });
        } else {
            await base44.entities.Performance.create({
                subject: selected,
                topic: topic.topic,
                topic_id: scoreForm.topicId,
                scores: [{ score, date: new Date().toISOString() }],
                average_score: score,
                last_attempted: new Date().toISOString(),
            });
        }

        // SM-2 auto-schedule
        let daysUntilRevision = 7;
        if (score < 40) daysUntilRevision = 1;
        else if (score < 70) daysUntilRevision = 3;

        const revisionDate = new Date(Date.now() + daysUntilRevision * 86400000)
            .toISOString()
            .split("T")[0];
        await base44.entities.PlannerSession.create({
            subject: selected,
            topic: topic.topic,
            scheduled_date: revisionDate,
            duration: score < 40 ? 45 : score < 70 ? 30 : 20,
            completed: false,
            is_auto_scheduled: true,
        });

        toast.success(`Score logged! Revision auto-scheduled in ${daysUntilRevision} day(s)`);
        setShowScoreForm(false);
        setScoreForm({ topicId: "", score: "" });
        await loadPerformances();
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Weakness Report</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        See how you're performing across topics
                    </p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl"
                    onClick={() => setShowScoreForm(!showScoreForm)}
                >
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Log Score
                </Button>
            </div>

            <SubjectTabs subjects={subjects} selected={selected} onSelect={setSelected} />

            {/* Score form */}
            {showScoreForm && (
                <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold">Log a Quiz/Test Score</h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <select
                            value={scoreForm.topicId}
                            onChange={(e) => setScoreForm({ ...scoreForm, topicId: e.target.value })}
                            className="flex-1 bg-muted rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            <option value="">Select topic...</option>
                            {topics.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.topic}
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Score (0-100)"
                            value={scoreForm.score}
                            onChange={(e) => setScoreForm({ ...scoreForm, score: e.target.value })}
                            className="w-full sm:w-32 bg-muted rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        <Button
                            onClick={handleLogScore}
                            disabled={!scoreForm.topicId || !scoreForm.score}
                            className="rounded-xl"
                        >
                            Save
                        </Button>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
            ) : chartData.every((d) => d.score === 0) ? (
                <div className="bg-card border border-border rounded-2xl p-12 text-center">
                    <FileQuestion className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-1">No quiz data yet</h3>
                    <p className="text-sm text-muted-foreground">
                        Log a score above to see your performance chart
                    </p>
                </div>
            ) : (
                <>
                    {/* Chart */}
                    <div className="bg-card border border-border rounded-2xl p-5">
                        <h3 className="text-sm font-semibold mb-4">Topic Scores — {selected}</h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={140}
                                        tick={{ fontSize: 11 }}
                                    />
                                    <Tooltip
                                        content={({ payload }) => {
                                            if (!payload?.[0]) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <div className="bg-card border border-border rounded-lg shadow-lg px-3 py-2 text-xs">
                                                    <p className="font-medium">{d.fullName}</p>
                                                    <p className="text-muted-foreground">Score: {d.score}%</p>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={20}>
                                        {chartData.map((entry, i) => (
                                            <Cell key={i} fill={getColor(entry.score)} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded bg-red-500" /> Weak (&lt;40%)
                            </span>
                            <span className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded bg-amber-500" /> Moderate (40-70%)
                            </span>
                            <span className="flex items-center gap-1.5">
                                <div className="w-3 h-3 rounded bg-green-500" /> Strong (&gt;70%)
                            </span>
                        </div>
                    </div>

                    {/* Weak Topics */}
                    {weakTopics.length > 0 && (
                        <div>
                            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-red-500" />
                                Your Weak Topics
                            </h3>
                            <div className="space-y-2">
                                {weakTopics.map((perf) => (
                                    <div
                                        key={perf.id}
                                        className="flex items-center justify-between bg-red-50 border border-red-100 rounded-xl p-4"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">{perf.topic}</p>
                                            <p className="text-xs text-red-600">
                                                Average: {perf.average_score}% · Needs revision
                                            </p>
                                        </div>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleScheduleRevision(perf)}
                                            disabled={scheduling === perf.topic_id}
                                            className="rounded-lg border-red-200 text-red-600 hover:bg-red-100"
                                        >
                                            <Calendar className="w-3.5 h-3.5 mr-1" />
                                            Schedule
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}