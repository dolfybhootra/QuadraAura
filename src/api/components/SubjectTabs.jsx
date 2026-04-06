import { SUBJECT_COLORS } from "@/lib/topicData";

export default function SubjectTabs({ subjects, selected, onSelect }) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {subjects.map((subject) => {
                const colors = SUBJECT_COLORS[subject] || {};
                const isActive = selected === subject;
                return (
                    <button
                        key={subject}
                        onClick={() => onSelect(subject)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${isActive
                                ? `${colors.bg} text-white shadow-md`
                                : `${colors.light} ${colors.text} hover:shadow-sm`
                            }`}
                    >
                        {subject}
                    </button>
                );
            })}
        </div>
    );
}
