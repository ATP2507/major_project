import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface EmotionBarProps {
  emotion: string;
  confidence: number;
}

const emotionConfig: Record<string, { emoji: string; color: string; bgColor: string }> = {
  joy: { emoji: "😊", color: "text-yellow-600", bgColor: "bg-yellow-500" },
  sadness: { emoji: "😢", color: "text-blue-600", bgColor: "bg-blue-500" },
  anger: { emoji: "😠", color: "text-red-600", bgColor: "bg-red-500" },
  fear: { emoji: "😨", color: "text-purple-600", bgColor: "bg-purple-500" },
  surprise: { emoji: "😲", color: "text-orange-600", bgColor: "bg-orange-500" },
  disgust: { emoji: "🤢", color: "text-green-600", bgColor: "bg-green-500" },
};

const EmotionBar = ({ emotion, confidence }: EmotionBarProps) => {
  const config = emotionConfig[emotion.toLowerCase()] || emotionConfig.joy;
  const percentage = confidence * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{config.emoji}</span>
          <span className={cn("font-semibold capitalize", config.color)}>
            {emotion}
          </span>
        </div>
        <span className="text-sm font-medium">{percentage.toFixed(1)}%</span>
      </div>
      <div className="relative h-3 bg-muted rounded-full overflow-hidden">
        <div
          className={cn("h-full transition-all duration-500", config.bgColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default EmotionBar;
