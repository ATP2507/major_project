import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import EmotionBar from "./EmotionBar";

interface VideoAnalysisProps {
  onResult: (result: any) => void;
}

const VideoAnalysis = ({ onResult }: VideoAnalysisProps) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 45 * 1024 * 1024) {
        setError("File size exceeded. Video files must be under 45 MB.");
        setVideoFile(null);
        return;
      }
      setError("");
      setVideoFile(file);
    }
  };

  const analyzeVideo = async () => {
    if (!videoFile) {
      toast.error("Please select a video file");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-emotion", {
        body: { 
          type: "video",
          filename: videoFile.name
        }
      });

      if (error) throw error;

      const analysisResult = {
        id: Date.now(),
        type: "video",
        input: videoFile.name,
        timestamp: new Date().toISOString(),
        ...data
      };

      setResult(analysisResult);
      onResult(analysisResult);
      toast.success("Video analysis complete!");
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast.error(error.message || "Failed to analyze video");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-medium mb-2 block">Upload video file</label>
        {videoFile ? (
          <div className="flex items-center gap-3">
            <Badge variant="default" className="bg-green-600 hover:bg-green-700 text-white">
              ✓ Uploaded
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVideoFile(null)}
            >
              Change file
            </Button>
          </div>
        ) : (
          <Input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
          />
        )}
        {error && (
          <p className="text-sm text-red-500 mt-1">{error}</p>
        )}
        <p className="text-xs text-muted-foreground mt-2">
          Supported: MP4, MOV, AVI (max 45MB)
        </p>
      </div>

      <Button 
        onClick={analyzeVideo} 
        disabled={loading || !videoFile}
        className="w-full"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing Video...
          </>
        ) : (
          <>
            <Video className="mr-2 h-4 w-4" />
            Analyze Video
          </>
        )}
      </Button>

      {result && (
        <Card className="p-6 space-y-4 bg-gradient-to-br from-card to-card/50">
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              🎥 Eyebrow Emotion Analysis ({result.analysisWindow || "0-5 seconds"})
            </h3>
            <EmotionBar emotion={result.emotion} confidence={result.confidence} />
          </div>
          
          {result.eyebrowAnalysis && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium mb-3">Eyebrow Metrics:</h4>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Raise Intensity</span>
                      <span className="font-medium">{(result.eyebrowAnalysis.raiseIntensity * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bg-muted/30 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emotion-surprise to-emotion-joy transition-all"
                        style={{ width: `${result.eyebrowAnalysis.raiseIntensity * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Furrow Intensity</span>
                      <span className="font-medium">{(result.eyebrowAnalysis.furrowIntensity * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bg-muted/30 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emotion-anger to-emotion-sadness transition-all"
                        style={{ width: `${result.eyebrowAnalysis.furrowIntensity * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Asymmetry</span>
                      <span className="font-medium">{(result.eyebrowAnalysis.asymmetry * 100).toFixed(0)}%</span>
                    </div>
                    <div className="bg-muted/30 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-muted-foreground to-foreground transition-all"
                        style={{ width: `${result.eyebrowAnalysis.asymmetry * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>


              <div className="flex gap-2">
                {result.eyebrowAnalysis.movementPattern && (
                  <div className="flex-1 p-2 rounded bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">Movement</p>
                    <p className="text-sm font-medium capitalize">{result.eyebrowAnalysis.movementPattern}</p>
                  </div>
                )}
                {result.eyebrowAnalysis.dominantFeature && (
                  <div className="flex-1 p-2 rounded bg-muted/30 text-center">
                    <p className="text-xs text-muted-foreground">Dominant</p>
                    <p className="text-sm font-medium">{result.eyebrowAnalysis.dominantFeature}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default VideoAnalysis;
