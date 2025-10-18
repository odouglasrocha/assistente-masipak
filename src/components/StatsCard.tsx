import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: number | string;
  total?: number;
  suffix?: string;
  icon: LucideIcon;
  iconColor?: string;
}

export const StatsCard = ({ title, value, total, suffix, icon: Icon, iconColor = "text-primary" }: StatsCardProps) => {
  return (
    <Card className="transition-smooth hover:shadow-md hover:-translate-y-1">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div className="flex items-baseline gap-1">
          <p className="text-3xl font-bold">
            {value}
            {suffix && <span className="text-xl text-muted-foreground">{suffix}</span>}
          </p>
          {total && <span className="text-lg text-muted-foreground">/{total}</span>}
        </div>
      </CardContent>
    </Card>
  );
};
