import { Clock, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUBJECT_COLORS } from "@/lib/topicData";

export default function SessionCard({ session, onMarkDone, compact = false }) {
    const colors = SUBJECT_COLORS[session.subject] || SUBJECT_COLORS.Maths;

    return (
        <div
            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 ${session.completed
                    ? "bg-muted/50 border-border opacity-60"
                    : `${colors.light} ${colors.border} hover:shadow-sm`
                }`}
        >
            <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${session.completed ? "bg-muted" : colors.bg + " text-white"
                    }`}
            >
                {session.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
                ) : (
                    <Clock className="w-5 h-5" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium truncate ${session.completed ? "line-through" : ""}`}>
                        {session.topic}
                    </p>
                    {session.is_auto_scheduled && (
                        <span className="flex items-center gap-0.5 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                            <Sparkles className="w-2.5 h-2.5" />
                            Auto
                        </span>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                    {session.subject} · {session.duration} min
                </p>
            </div>
            {!session.completed && !compact && (
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onMarkDone?.(session)}
                    className="text-primary hover:bg-primary/10 flex-shrink-0"
                >
                    Done
                </Button>
            )}
        </div>
    );
}