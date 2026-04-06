import { GraduationCap } from "lucide-react";

export default function TypingIndicator() {
    return (
        <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-bl-md px-5 py-3.5">
                <div className="flex items-center gap-1.5 dot-pulse">
                    <span className="w-2 h-2 rounded-full bg-primary/60" />
                    <span className="w-2 h-2 rounded-full bg-primary/60" />
                    <span className="w-2 h-2 rounded-full bg-primary/60" />
                </div>
            </div>
        </div>
    );
}