import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, CheckCircle, ExternalLink, Share2, Copy, Check } from "lucide-react";
import { useState } from "react";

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

interface ReportData {
  analysis_id: string;
  status: string;
  address: string;
  summary: {
    final_score: number;
    risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
    top_reasons: string[];
    recommendation: string;
    token_count: number;
    high_risk_count: number;
    caution_count: number;
    safe_count: number;
  };
  token_reports: TokenReport[];
  analysis_timestamp: string;
}

export default function Report() {
  const { id } = useParams();
  const [copied, setCopied] = useState(false);

  const { data: report, isLoading, error } = useQuery<ReportData>({
    queryKey: ["/api/analysis", id],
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

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer hover-elevate px-3 py-2 rounded-md">
              <Shield className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg">AI Wallet Guard</span>
            </div>
          </Link>

          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleShare}
            className="gap-2"
            data-testid="button-share-report"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied!" : "Share Report"}
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="space-y-6">
            <Skeleton className="h-64" />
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
              Failed to load report. This report may not exist or has been deleted.
            </AlertDescription>
          </Alert>
        )}

        {/* Report */}
        {report && (
          <>
            {/* Report Header */}
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-2">Security Analysis Report</CardTitle>
                    <CardDescription className="space-y-1">
                      <div className="font-mono text-sm">{report.address}</div>
                      <div className="text-xs">
                        Analyzed on {new Date(report.analysis_timestamp).toLocaleString()}
                      </div>
                    </CardDescription>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-primary/20">
                    Read-Only Report
                  </Badge>
                </div>
              </CardHeader>
            </Card>

            {/* Overall Risk Score */}
            <Card className="mb-8 border-l-4" style={{ 
              borderLeftColor: report.summary.risk_level === "SAFE" ? "rgb(34 197 94)" :
                               report.summary.risk_level === "CAUTION" ? "rgb(234 179 8)" :
                               "rgb(239 68 68)"
            }}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-2">Overall Risk Assessment</CardTitle>
                    <div className="flex items-center gap-3 mb-4">
                      <Badge className={getRiskColor(report.summary.risk_level)}>
                        {getRiskIcon(report.summary.risk_level)}
                        <span className="ml-2">{report.summary.risk_level.replace('_', ' ')}</span>
                      </Badge>
                      <span className="text-5xl font-bold font-mono">
                        {(report.summary.final_score * 100).toFixed(1)}
                      </span>
                    </div>
                    <Progress 
                      value={report.summary.final_score * 100} 
                      className="h-3 mb-4"
                    />
                  </div>
                </div>

                <div className="bg-muted p-4 rounded-md mb-4">
                  <div className="font-semibold mb-2">Recommendation:</div>
                  <p className="text-muted-foreground">{report.summary.recommendation}</p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-md">
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {report.summary.safe_count}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Safe Tokens</div>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-md">
                    <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">
                      {report.summary.caution_count}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Caution Tokens</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 dark:bg-red-950/20 rounded-md">
                    <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                      {report.summary.high_risk_count}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">High Risk Tokens</div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Token Reports */}
            {report.token_reports && report.token_reports.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Token-Level Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {report.token_reports.map((token) => (
                    <Card 
                      key={token.id} 
                      className="border-l-4"
                      style={{ 
                        borderLeftColor: token.risk_level === "SAFE" ? "rgb(34 197 94)" :
                                       token.risk_level === "CAUTION" ? "rgb(234 179 8)" :
                                       "rgb(239 68 68)"
                      }}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg truncate">
                              {token.token_symbol || "Unknown Token"}
                            </CardTitle>
                            <CardDescription className="font-mono text-xs truncate">
                              {token.contract_address.slice(0, 6)}...{token.contract_address.slice(-4)}
                            </CardDescription>
                          </div>
                          <Badge className={getRiskColor(token.risk_level)}>
                            {token.risk_level.replace('_', ' ')}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Risk Score</span>
                            <span className="font-mono font-semibold">{(token.score * 100).toFixed(1)}</span>
                          </div>
                          <Progress value={token.score * 100} className="h-2" />
                        </div>

                        <div className="text-sm">
                          <div className="font-semibold mb-2">Analysis Summary:</div>
                          <p className="text-muted-foreground">{token.explain_short}</p>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-semibold">Risk Factors:</div>
                          <ul className="text-sm space-y-1.5">
                            {token.reasons.map((reason, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                                <span className="text-muted-foreground">{reason}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-2">
                          <div className="text-sm font-semibold">Recommended Actions:</div>
                          <ul className="text-sm space-y-1.5">
                            {token.recommended_actions.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                                <span className="text-muted-foreground">{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full gap-2"
                          asChild
                        >
                          <a 
                            href={`https://polygonscan.com/address/${token.contract_address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View on PolygonScan
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* CTA to analyze own wallet */}
            <Card className="mt-8 bg-primary/5 border-primary/20">
              <CardContent className="py-8 text-center">
                <Shield className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Protect Your Own Wallet</h3>
                <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                  Get instant AI-powered security analysis for your Polygon wallet. Connect now to detect scam tokens and protect your funds.
                </p>
                <Link href="/dashboard">
                  <Button size="lg">Analyze My Wallet</Button>
                </Link>
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-card mt-12 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-primary" />
            <span>AI Wallet Guard</span>
          </div>
          <p>Powered by AI on Polygon Mainnet</p>
        </div>
      </footer>
    </div>
  );
}
