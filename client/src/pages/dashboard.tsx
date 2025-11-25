import { useAccount, useDisconnect } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink, 
  Share2, 
  Clock,
  RefreshCw,
  LogOut,
  Wallet
} from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";

interface TokenReport {
  id: string;
  contract_address: string;
  token_name?: string;
  token_symbol?: string;
  score: number;
  risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
  llm_confidence: number;
  heuristic_score: number;
  reasons: string[];
  recommended_actions: string[];
  explain_short: string;
  heuristic_details: {
    contract_age_days: number;
    owner_holding_percent: number;
    liquidity_usd: number;
    holder_count: number;
    is_verified: boolean;
  };
}

interface AnalysisData {
  analysis_id: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  address: string;
  summary?: {
    final_score: number;
    risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
    top_reasons: string[];
    recommendation: string;
    token_count: number;
    high_risk_count: number;
    caution_count: number;
    safe_count: number;
  };
  token_reports?: TokenReport[];
  analysis_timestamp?: string;
}

export default function Dashboard() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();

  // Fetch wallet analysis
  const { data: analysis, isLoading, error, refetch } = useQuery<AnalysisData>({
    queryKey: ["/api/analyze/wallet", address],
    enabled: !!address && isConnected,
    refetchOnWindowFocus: false,
  });

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "SAFE":
        return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900";
      case "CAUTION":
        return "text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-900";
      case "HIGH_RISK":
        return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900";
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case "SAFE":
        return <CheckCircle className="w-5 h-5" />;
      case "CAUTION":
        return <AlertTriangle className="w-5 h-5" />;
      case "HIGH_RISK":
        return <Shield className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const isWrongNetwork = chain && chain.id !== 137; // Polygon mainnet chain ID

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Connect Your Wallet</CardTitle>
            <CardDescription>
              Connect to Polygon mainnet to analyze your wallet for scam tokens and security risks.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ConnectButton />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isWrongNetwork) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="max-w-md w-full border-destructive">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl">Wrong Network</CardTitle>
            <CardDescription>
              Please switch to Polygon Mainnet in your wallet to use AI Wallet Guard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Currently connected to: {chain?.name || "Unknown Network"}
                <br />
                Required network: Polygon Mainnet
              </AlertDescription>
            </Alert>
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
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer hover-elevate px-3 py-2 rounded-md">
              <Shield className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg">AI Wallet Guard</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link href="/history">
              <Button variant="ghost" size="sm" className="gap-2" data-testid="link-history">
                <Clock className="w-4 h-4" />
                History
              </Button>
            </Link>
            <ConnectButton />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => disconnect()} 
              data-testid="button-disconnect"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Wallet Info Card */}
        <Card className="mb-8" data-testid="card-wallet-info">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
            <div>
              <CardTitle className="text-2xl">Wallet Analysis</CardTitle>
              <CardDescription className="font-mono text-sm mt-1">
                {address}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => refetch()} 
                disabled={isLoading}
                data-testid="button-reanalyze"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Re-analyze
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-72 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-64" />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Failed to analyze wallet. Please try again or contact support if the issue persists.
            </AlertDescription>
          </Alert>
        )}

        {/* Analysis Results */}
        {analysis?.summary && (
          <>
            {/* Overall Risk Score */}
            <Card className="mb-8 border-l-4" style={{ 
              borderLeftColor: analysis.summary.risk_level === "SAFE" ? "rgb(34 197 94)" :
                               analysis.summary.risk_level === "CAUTION" ? "rgb(234 179 8)" :
                               "rgb(239 68 68)"
            }} data-testid="card-risk-summary">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <CardTitle className="text-3xl mb-2">Overall Risk Score</CardTitle>
                    <div className="flex items-center gap-3 mb-4">
                      <Badge className={getRiskColor(analysis.summary.risk_level)}>
                        {getRiskIcon(analysis.summary.risk_level)}
                        <span className="ml-2">{analysis.summary.risk_level.replace('_', ' ')}</span>
                      </Badge>
                      <span className="text-4xl font-bold font-mono">
                        {(analysis.summary.final_score * 100).toFixed(1)}
                      </span>
                    </div>
                    <Progress 
                      value={analysis.summary.final_score * 100} 
                      className="h-3 mb-4"
                    />
                  </div>
                </div>

                <CardDescription className="text-base">
                  <strong>Recommendation:</strong> {analysis.summary.recommendation}
                </CardDescription>

                <div className="grid grid-cols-3 gap-4 mt-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {analysis.summary.safe_count}
                    </div>
                    <div className="text-sm text-muted-foreground">Safe Tokens</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                      {analysis.summary.caution_count}
                    </div>
                    <div className="text-sm text-muted-foreground">Caution Tokens</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {analysis.summary.high_risk_count}
                    </div>
                    <div className="text-sm text-muted-foreground">High Risk Tokens</div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Token Grid */}
            {analysis.token_reports && analysis.token_reports.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Token Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {analysis.token_reports.map((token) => (
                    <Card 
                      key={token.id} 
                      className="hover-elevate border-l-4"
                      style={{ 
                        borderLeftColor: token.risk_level === "SAFE" ? "rgb(34 197 94)" :
                                       token.risk_level === "CAUTION" ? "rgb(234 179 8)" :
                                       "rgb(239 68 68)"
                      }}
                      data-testid={`card-token-${token.contract_address}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg truncate">
                              {token.token_symbol || "Unknown"}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs truncate">
                              {token.contract_address.slice(0, 6)}...{token.contract_address.slice(-4)}
                            </CardDescription>
                          </div>
                          <Badge className={getRiskColor(token.risk_level)} data-testid={`badge-risk-${token.risk_level.toLowerCase()}`}>
                            {token.risk_level.replace('_', ' ')}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Risk Score</span>
                            <span className="font-mono font-semibold">{(token.score * 100).toFixed(1)}</span>
                          </div>
                          <Progress value={token.score * 100} className="h-2" />
                        </div>

                        <div className="text-sm text-muted-foreground">
                          {token.explain_short}
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-semibold">Key Risks:</div>
                          <ul className="text-xs space-y-1 text-muted-foreground">
                            {token.reasons.slice(0, 2).map((reason, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <span className="text-destructive mt-0.5">•</span>
                                <span>{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1 gap-1 text-xs"
                            asChild
                            data-testid={`button-view-polygonscan-${token.contract_address}`}
                          >
                            <a 
                              href={`https://polygonscan.com/address/${token.contract_address}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="w-3 h-3" />
                              PolygonScan
                            </a>
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="gap-1 text-xs"
                            data-testid={`button-share-${token.contract_address}`}
                          >
                            <Share2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {analysis.token_reports && analysis.token_reports.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Tokens Found</h3>
                  <p className="text-muted-foreground">
                    This wallet doesn't contain any ERC-20 tokens on Polygon mainnet.
                  </p>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
