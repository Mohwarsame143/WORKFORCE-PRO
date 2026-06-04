import React from "react";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
}: StatsCardProps) {
  return (
    <div className="premium-card p-5 relative overflow-hidden group">
      {/* Background industrial overlay lines for premium design */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-xl group-hover:from-primary/10 transition-all duration-300"></div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
          {title}
        </span>
        <div className="p-2 rounded-lg bg-secondary/50 border border-border-muted group-hover:border-primary/20 transition-all duration-300">
          <Icon className="w-4 h-4 text-primary" />
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-xl md:text-2xl font-extrabold tracking-tight text-foreground">
          {value}
        </h3>
        
        {(description || trend) && (
          <div className="flex items-center gap-1.5 mt-1">
            {trend && (
              <span
                className={`text-[10px] font-bold ${
                  trend.isPositive ? "text-success" : "text-destructive"
                }`}
              >
                {trend.value}
              </span>
            )}
            {description && (
              <span className="text-[10px] font-medium text-muted-foreground truncate">
                {description}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Golden/yellow bottom hover strip */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary/20 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
    </div>
  );
}
