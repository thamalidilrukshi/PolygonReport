import { useAccount } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, Clock, ArrowLeft, ExternalLink } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatDistanceToNow } from "date-fns";

interface HistoricalAnalysis {
  analysis_id: string;
  final_score: number;
  risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
  token_count: number;
  created_at: string;
  status: string;
}

interface HistoryData {
  address: string;
  total_analyses: number;
  analyses: HistoricalAnalysis[];
}

export default function History() {
  const { address, isConnected } = useAccount();

  const { data: history, isLoading, error } = useQuery<HistoryData>({
    queryKey: ["/api/history", address],
    enabled: !!address && isConnected,
  });

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "SAFE":
        return "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20";
      case "CAUTION":
        return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20";
      case "HIGH_RISK":
        return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Analysis History</CardTitle>
            <CardDescription>
              Connect your wallet to view past security analyses.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ConnectButton />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>

          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">AI Wallet Guard</span>
          </div>

          <ConnectButton />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Analysis History</h1>
          <p className="text-muted-foreground font-mono text-sm">
            {address}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Failed to load analysis history. Please try again.
            </AlertDescription>
          </Alert>
        )}

        {/* Empty State */}
        {history && history.analyses.length === 0 && (
          <Card>
            <CardContent className="py-16 text-center">
              <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-2xl font-semibold mb-2">No Analysis History</h3>
              <p className="text-muted-foreground mb-6">
                You haven't analyzed this wallet yet. Run your first security scan to get started.
              </p>
              <Link href="/dashboard">
                <Button>Analyze Wallet</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* History List */}
        {history && history.analyses.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-muted-foreground">
                Total Analyses: <span className="font-semibold text-foreground">{history.total_analyses}</span>
              </div>
            </div>

            {history.analyses.map((analysis) => (
              <Card 
                key={analysis.analysis_id} 
                className="hover-elevate border-l-4"
                style={{ 
                  borderLeftColor: analysis.risk_level === "SAFE" ? "rgb(34 197 94)" :
                                 analysis.risk_level === "CAUTION" ? "rgb(234 179 8)" :
                                 "rgb(239 68 68)"
                }}
                data-testid={`card-analysis-${analysis.analysis_id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">
                          Scan from {formatDistanceToNow(new Date(analysis.created_at), { addSuffix: true })}
                        </CardTitle>
                        <Badge className={getRiskColor(analysis.risk_level)}>
                          {analysis.risk_level.replace('_', ' ')}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(analysis.created_at).toLocaleString()}
                        </span>
                        <span>
                          {analysis.token_count} tokens analyzed
                        </span>
                      </CardDescription>
                    </div>

                    <div className="text-right">
                      <div className="text-3xl font-bold font-mono">
                        {(analysis.final_score * 100).toFixed(1)}
                      </div>
                      <div className="text-xs text-muted-foreground">Risk Score</div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="flex gap-2">
                    <Link href={`/report/${analysis.analysis_id}`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        View Full Report
                        <ExternalLink className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
