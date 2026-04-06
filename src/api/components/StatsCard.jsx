export default function StatsCard({ icon: Icon, label, value, color = "primary", subtitle }) {
    const colorMap = {
        primary: "bg-primary/10 text-primary",
        orange: "bg-orange-100 text-orange-600",
        red: "bg-red-100 text-red-600",
        blue: "bg-blue-100 text-blue-600",
    };

    return (
        <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-md transition-shadow duration-300">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-muted-foreground font-medium">{label}</p>
                    <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
                    {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorMap[color] || colorMap.primary}`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
        </div>
    );
}