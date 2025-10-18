import { Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

interface AchievementBadgeProps {
  achievement: Achievement;
}

export const AchievementBadge = ({ achievement }: AchievementBadgeProps) => {
  return (
    <Card 
      className={`transition-smooth ${
        achievement.unlocked 
          ? "hover:shadow-md hover:-translate-y-1 shadow-glow" 
          : "opacity-60 grayscale"
      }`}
    >
      <CardContent className="pt-6 text-center">
        <div className="mb-3 text-4xl">{achievement.unlocked ? achievement.icon : <Lock className="w-10 h-10 mx-auto text-muted-foreground" />}</div>
        <h4 className="font-semibold mb-1">{achievement.name}</h4>
        <p className="text-sm text-muted-foreground">{achievement.description}</p>
        {achievement.unlocked && (
          <div className="mt-3 text-xs font-medium text-success">Conquistado!</div>
        )}
      </CardContent>
    </Card>
  );
};
