import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import EmotionBar from "./EmotionBar";

interface TextAnalysisProps {
  onResult: (result: any) => void;
}

const TextAnalysis = ({ onResult }: TextAnalysisProps) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const isOnlySpecialCharacters = (input: string) => {
    return /^[^a-zA-Z0-9]+$/.test(input.trim());
  };

  const isTooShort = (input: string) => {
    const words = input.trim().split(/\s+/).filter(w => w.length > 0);
    return words.length <= 1 && input.trim().length < 10;
  };

  const analyzeText = async () => {
    if (!text.trim()) {
      setError("Please enter some text to analyze");
      return;
    }

    if (isOnlySpecialCharacters(text)) {
      setError("Invalid input. Please enter meaningful text.");
      return;
    }

    if (isTooShort(text)) {
      setError("Please enter descriptive text.");
      return;
    }

    setError("");

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-emotion", {
        body: { text, type: "text" }
      });

      if (error) throw error;

      const analysisResult = {
        id: Date.now(),
        type: "text",
        input: text,
        timestamp: new Date().toISOString(),
        ...data
      };

      setResult(analysisResult);
      onResult(analysisResult);
      toast.success("Analysis complete!");
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast.error(error.message || "Failed to analyze text");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-2 block">Enter text to analyze</label>
        <Textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          placeholder="Type or paste your text here... (e.g., tweets, reviews, messages)"
          className="min-h-[150px] resize-none"
        />
        {error && (
          <p className="text-sm text-red-500 mt-1">{error}</p>
        )}
      </div>

      <Button 
        onClick={analyzeText} 
        disabled={loading || !text.trim()}
        className="w-full"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing...
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Analyze Text
          </>
        )}
      </Button>

      {result && (
        <Card className="p-6 space-y-6 bg-gradient-to-br from-card to-card/50">
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              😊 Emotion Detection
            </h3>
            <EmotionBar emotion={result.emotion} confidence={result.confidence} />
          </div>

          {result.sarcasm !== undefined && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                😏 Sarcasm Detection
              </h3>
              <Badge variant={result.sarcasm ? "destructive" : "secondary"} className="text-sm">
                {result.sarcasm ? "Sarcastic" : "Not Sarcastic"} ({(result.sarcasmConfidence * 100).toFixed(1)}%)
              </Badge>
            </div>
          )}

          {result.aspects && result.aspects.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                🎯 Aspect-Based Sentiment
              </h3>
              <div className="space-y-2">
                {result.aspects.map((aspect: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <span className="font-medium">{aspect.aspect}</span>
                    <Badge 
                      variant={aspect.sentiment === "positive" ? "default" : aspect.sentiment === "negative" ? "destructive" : "secondary"}
                    >
                      {aspect.sentiment} ({(aspect.confidence * 100).toFixed(1)}%)
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default TextAnalysis;
