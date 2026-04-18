import { cn } from "@/lib/utils";

export default function StatCard({ icon: Icon, label, value, subtitle, className }) {
  return (
    <div className={cn(
      "bg-card rounded-xl border border-border p-6 transition-all duration-300 hover:shadow-md hover:shadow-primary/5",
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-3xl font-heading font-semibold mt-2 tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
          <Icon className="h-5 w-5 text-accent-foreground" />
        </div>
      </div>
    </div>
  );
}