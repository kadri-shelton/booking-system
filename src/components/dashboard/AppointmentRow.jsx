import { cn } from "@/lib/utils";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const statusColors = {
  "Scheduled": "bg-blue-50 text-blue-700 border-blue-200",
  "Confirmed": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  "Completed": "bg-green-50 text-green-700 border-green-200",
  "Cancelled": "bg-red-50 text-red-700 border-red-200",
  "No Show": "bg-gray-50 text-gray-700 border-gray-200",
};

export default function AppointmentRow({ appointment }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors group">
      <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-accent flex flex-col items-center justify-center">
        <span className="text-xs font-medium text-accent-foreground">{appointment.time}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{appointment.client_name}</p>
        <p className="text-xs text-muted-foreground truncate">{appointment.service_name} • {appointment.staff_name}</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          {appointment.duration}min
        </div>
        <span className={cn(
          "text-xs px-2 py-1 rounded-full border font-medium",
          statusColors[appointment.status] || "bg-muted text-muted-foreground"
        )}>
          {appointment.status}
        </span>
      </div>
    </div>
  );
}