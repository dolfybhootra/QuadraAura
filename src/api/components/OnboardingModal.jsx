import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ALL_SUBJECTS } from "@/lib/topicData";
import { GraduationCap, ChevronRight } from "lucide-react";

export default function OnboardingModal({ onComplete }) {
    const [step, setStep] = useState(0);
    const [gradeLevel, setGradeLevel] = useState(null);
    const [subjects, setSubjects] = useState([]);
    const [saving, setSaving] = useState(false);

    const toggleSubject = (s) => {
        setSubjects((prev) =>
            prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
        );
    };

    const handleFinish = async () => {
        setSaving(true);
        await base44.auth.updateMe({
            grade_level: gradeLevel,
            subjects,
            streak: 0,
            last_active_date: new Date().toISOString().split("T")[0],
        });
        setSaving(false);
        onComplete();
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-card rounded-3xl shadow-2xl max-w-md w-full p-8 space-y-6">
                <div className="text-center">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <GraduationCap className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">Welcome to EduMind AI</h2>
                    <p className="text-muted-foreground text-sm mt-1">Let's set up your profile</p>
                </div>

                {step === 0 && (
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-center">What grade are you in?</p>
                        <div className="grid grid-cols-5 gap-2">
                            {[8, 9, 10, 11, 12].map((g) => (
                                <button
                                    key={g}
                                    onClick={() => setGradeLevel(g)}
                                    className={`py-3 rounded-xl text-sm font-semibold transition-all ${gradeLevel === g
                                            ? "bg-primary text-primary-foreground shadow-lg"
                                            : "bg-muted hover:bg-muted/80"
                                        }`}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                        <Button
                            className="w-full mt-4 rounded-xl"
                            disabled={!gradeLevel}
                            onClick={() => setStep(1)}
                        >
                            Continue <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-center">Select your subjects</p>
                        <div className="grid grid-cols-2 gap-2">
                            {ALL_SUBJECTS.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => toggleSubject(s)}
                                    className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${subjects.includes(s)
                                            ? "bg-primary text-primary-foreground shadow-lg"
                                            : "bg-muted hover:bg-muted/80"
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                        <Button
                            className="w-full mt-4 rounded-xl"
                            disabled={subjects.length === 0 || saving}
                            onClick={handleFinish}
                        >
                            {saving ? "Setting up..." : "Start Learning"}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}