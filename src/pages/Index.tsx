import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Brain, Sparkles } from "lucide-react";
import TextAnalysis from "@/components/analysis/TextAnalysis";
import AudioAnalysis from "@/components/analysis/AudioAnalysis";
import VideoAnalysis from "@/components/analysis/VideoAnalysis";
import ResultsDashboard from "@/components/analysis/ResultsDashboard";

const Index = () => {
  const [results, setResults] = useState<any[]>([]);

  const addResult = (result: any) => {
    setResults(prev => [result, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <header className="border-b border-border/40 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-accent">
              <Brain className="w-8 h-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                EmotionAI
              </h1>
              <p className="text-sm text-muted-foreground">Multi-Modal Emotion Analysis Platform</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-7xl">
        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <Card className="p-6 border-border/40 bg-gradient-to-br from-card to-card/50 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">6 Emotions</h3>
            </div>
            <p className="text-sm text-muted-foreground">Detect joy, sadness, anger, fear, surprise, and disgust</p>
          </Card>
          <Card className="p-6 border-border/40 bg-gradient-to-br from-card to-card/50 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <h3 className="font-semibold">Sarcasm Detection</h3>
            </div>
            <p className="text-sm text-muted-foreground">Identify sarcastic tone in text messages</p>
          </Card>
          <Card className="p-6 border-border/40 bg-gradient-to-br from-card to-card/50 hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">Aspect Analysis</h3>
            </div>
            <p className="text-sm text-muted-foreground">Extract sentiment for specific aspects in reviews</p>
          </Card>
        </div>

        {/* Analysis Tabs */}
        <Card className="border-border/40 shadow-xl">
          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3 h-auto p-2">
              <TabsTrigger value="text" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                📝 Text
              </TabsTrigger>
              <TabsTrigger value="audio" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                🎙️ Audio
              </TabsTrigger>
              <TabsTrigger value="video" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                🎥 Video
              </TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="p-6">
              <TextAnalysis onResult={addResult} />
            </TabsContent>

            <TabsContent value="audio" className="p-6">
              <AudioAnalysis onResult={addResult} />
            </TabsContent>

            <TabsContent value="video" className="p-6">
              <VideoAnalysis onResult={addResult} />
            </TabsContent>
          </Tabs>
        </Card>

        {/* Results Dashboard */}
        {results.length > 0 && (
          <div className="mt-12">
            <ResultsDashboard results={results} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
