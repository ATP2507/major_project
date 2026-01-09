import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Mic } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import EmotionBar from "./EmotionBar";

interface AudioAnalysisProps {
  onResult: (result: any) => void;
}

const AudioAnalysis = ({ onResult }: AudioAnalysisProps) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        setError("File size exceeded. Audio files must be under 1 MB.");
        setAudioFile(null);
        return;
      }
      setError("");
      setAudioFile(file);
    }
  };

  const analyzeAudio = async () => {
    if (!audioFile) {
      toast.error("Please select an audio file");
      return;
    }

    setLoading(true);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioFile);
      reader.onload = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];
        
        const { data, error } = await supabase.functions.invoke("analyze-emotion", {
          body: { 
            audio: base64Audio,
            type: "audio",
            filename: audioFile.name
          }
        });

        if (error) throw error;

        const analysisResult = {
          id: Date.now(),
          type: "audio",
          input: audioFile.name,
          timestamp: new Date().toISOString(),
          ...data
        };

        setResult(analysisResult);
        onResult(analysisResult);
        toast.success("Audio analysis complete!");
        setLoading(false);
      };
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast.error(error.message || "Failed to analyze audio");
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-2 block">Upload audio file</label>
        {audioFile ? (
          <div className="flex items-center gap-3">
            <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white">
              ✓ Uploaded
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAudioFile(null)}
            >
              Change file
            </Button>
          </div>
        ) : (
          <Input
            type="file"
            accept="audio/*"
            onChange={handleFileChange}
            className="flex-1"
          />
        )}
        {error && (
          <p className="text-sm text-red-500 mt-1">{error}</p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          Supported: WAV, MP3, M4A (max 1MB)
        </p>
      </div>

      <Button 
        onClick={analyzeAudio} 
        disabled={loading || !audioFile}
        className="w-full"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing Audio...
          </>
        ) : (
          <>
            <Mic className="mr-2 h-4 w-4" />
            Analyze Audio
          </>
        )}
      </Button>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Audio Analysis Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-2">Emotion Detection</h3>
              <EmotionBar emotion={result.emotion} confidence={result.confidence} />
            </div>

            {result.transcription && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Transcription</h3>
                <p className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                  {result.transcription}
                </p>
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold mb-2">Sarcasm Detection</h3>
              <div className="flex items-center gap-2">
                <Badge variant={result.sarcasm ? "destructive" : "secondary"}>
                  {result.sarcasm ? 'Sarcastic' : 'Not Sarcastic'}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Confidence: {(result.sarcasmConfidence * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            {result.aspects && result.aspects.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Aspect-Based Sentiment</h3>
                <div className="space-y-2">
                  {result.aspects.map((aspect: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="font-medium">{aspect.aspect}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={aspect.sentiment === 'positive' ? 'default' : aspect.sentiment === 'negative' ? 'destructive' : 'secondary'}>
                          {aspect.sentiment}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {(aspect.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AudioAnalysis;
