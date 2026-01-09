import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BarChart3, Clock } from "lucide-react";

interface ResultsDashboardProps {
  results: any[];
}

const ResultsDashboard = ({ results }: ResultsDashboardProps) => {
  const emotionCounts = results.reduce((acc: Record<string, number>, r) => {
    acc[r.emotion] = (acc[r.emotion] || 0) + 1;
    return acc;
  }, {});

  return (
    <Card className="p-6 border-border/40">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-bold">Analysis Dashboard</h2>
        <Badge variant="secondary" className="ml-auto">
          {results.length} {results.length === 1 ? "result" : "results"}
        </Badge>
      </div>

      {/* Emotion Distribution */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Emotion Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(emotionCounts).map(([emotion, count]) => (
            <div key={emotion} className="p-3 rounded-lg bg-muted/50 border border-border/40">
              <div className="flex items-center justify-between">
                <span className="capitalize font-medium">{emotion}</span>
                <Badge variant="outline">{count as number}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Results */}
      <div>
        <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Recent Results</h3>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {results.map((result) => (
              <Card key={result.id} className="p-4 border-border/40 bg-gradient-to-br from-card to-card/30">
                <div className="flex items-start justify-between mb-2">
                  <Badge variant="outline" className="capitalize">
                    {result.type}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {new Date(result.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                
                <div className="text-sm mb-2">
                  <span className="font-medium">Input:</span>{" "}
                  <span className="text-muted-foreground">
                    {result.type === "text" 
                      ? result.input.substring(0, 50) + (result.input.length > 50 ? "..." : "")
                      : result.type === "audio"
                        ? "Audio file"
                        : result.type === "video"
                          ? "Video file"
                          : result.input
                    }
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant="default" className="capitalize">
                    {result.emotion}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {(result.confidence * 100).toFixed(1)}% confidence
                  </span>
                </div>

                {result.sarcasm !== undefined && (
                  <Badge variant={result.sarcasm ? "destructive" : "secondary"} className="mt-2">
                    {result.sarcasm ? "Sarcastic" : "Not Sarcastic"}
                  </Badge>
                )}
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>
    </Card>
  );
};

export default ResultsDashboard;
