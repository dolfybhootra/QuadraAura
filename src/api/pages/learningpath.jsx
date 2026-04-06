import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import SubjectTabs from "../components/SubjectTabs";
import { SUBJECT_TOPICS, SUBJECT_COLORS } from "@/lib/topicData";
import { CheckCircle2, Lock, Circle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LearningPath() {
    const { user } = useAuth();
    const subjects = user?.subjects || ["Maths"];
    const [selected, setSelected] = useState(subjects[0]);
    const [progress, setProgress] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(null);

    useEffect(() => {
        loadProgress();
    }, []);

    const loadProgress = async () => {
        setLoading(true);
        const data = await base44.entities.TopicProgress.list("-created_date", 500);
        setProgress(data);
        setLoading(false);
    };

    const topics = SUBJECT_TOPICS[selected] || [];
    const completedIds = progress
        .filter((p) => p.subject === selected && p.completed)
        .map((p) => p.topic_id);

    const completedCount = completedIds.length;
    const pct = topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

    // Find current topic (first not completed)
    const currentIdx = topics.findIndex((t) => !completedIds.includes(t.id));
    const colors = SUBJECT_COLORS[selected];

    const handleMarkDone = async (topic) => {
        setUpdating(topic.id);
        const existing = progress.find(
            (p) => p.subject === selected && p.topic_id === topic.id
        );
        if (existing) {
            await base44.entities.TopicProgress.update(existing.id, {
                completed: true,
                completed_date: new Date().toISOString(),
            });
        } else {
            await base44.entities.TopicProgress.create({
                subject: selected,
                topic_id: topic.id,
                topic_name: topic.topic,
                completed: true,
                completed_date: new Date().toISOString(),
            });
        }
        await loadProgress();
        setUpdating(null);
    };

    const handleUnmark = async (topic) => {
        setUpdating(topic.id);
        const existing = progress.find(
            (p) => p.subject === selected && p.topic_id === topic.id
        );
        if (existing) {
            await base44.entities.TopicProgress.update(existing.id, { completed: false });
        }
        await loadProgress();
        setUpdating(null);
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Learning Path</h1>
                <p className="text-muted-foreground text-sm mt-1">Track your progress through each subject</p>
            </div>

            <SubjectTabs subjects={subjects} selected={selected} onSelect={setSelected} />

            {/* Progress bar */}
            <div className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{selected} Progress</span>
                    <span className="text-sm font-semibold text-primary">{pct}%</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full transition-all duration-700 ${colors?.bg || "bg-primary"}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                    {completedCount} of {topics.length} topics completed
                </p>
            </div>

            {/* Topic roadmap */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-6 h-6 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
            ) : (
                <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-border" />

                    <div className="space-y-1">
                        {topics.map((topic, i) => {
                            const isCompleted = completedIds.includes(topic.id);
                            const isCurrent = i === currentIdx;
                            const isLocked = !isCompleted && i > currentIdx && currentIdx !== -1;
                            const isProcessing = updating === topic.id;

                            return (
                                <div key={topic.id} className="relative flex items-start gap-4 py-3">
                                    {/* Status icon */}
                                    <div className="relative z-10 flex-shrink-0">
                                        {isCompleted ? (
                                            <div className={`w-[46px] h-[46px] rounded-xl ${colors?.bg || "bg-primary"} flex items-center justify-center shadow-sm`}>
                                                <CheckCircle2 className="w-5 h-5 text-white" />
                                            </div>
                                        ) : isCurrent ? (
                                            <div className={`w-[46px] h-[46px] rounded-xl border-2 ${colors?.border || "border-primary"} ${colors?.light || "bg-primary/10"} flex items-center justify-center`}>
                                                <Circle className={`w-4 h-4 ${colors?.text || "text-primary"} animate-pulse`} />
                                            </div>
                                        ) : (
                                            <div className="w-[46px] h-[46px] rounded-xl bg-muted flex items-center justify-center">
                                                <Lock className="w-4 h-4 text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div
                                        className={`flex-1 bg-card border rounded-xl p-4 transition-all ${isCurrent
                                                ? `${colors?.border || "border-primary"} shadow-sm`
                                                : isLocked
                                                    ? "border-border opacity-50"
                                                    : "border-border"
                                            }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3
                                                        className={`text-sm font-semibold ${isCompleted ? "line-through text-muted-foreground" : ""
                                                            }`}
                                                    >
                                                        {topic.topic}
                                                    </h3>
                                                    {isCurrent && (
                                                        <span className="text-[10px] font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                                            Current
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-1">{topic.description}</p>
                                                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                                    <Clock className="w-3 h-3" />
                                                    {topic.estimatedTime}
                                                </div>
                                            </div>
                                            <div className="flex-shrink-0">
                                                {isCompleted ? (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleUnmark(topic)}
                                                        disabled={isProcessing}
                                                        className="text-xs text-muted-foreground rounded-lg"
                                                    >
                                                        Undo
                                                    </Button>
                                                ) : isCurrent ? (
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleMarkDone(topic)}
                                                        disabled={isProcessing}
                                                        className="rounded-lg text-xs"
                                                    >
                                                        {isProcessing ? "Saving..." : "Mark Done"}
                                                    </Button>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}