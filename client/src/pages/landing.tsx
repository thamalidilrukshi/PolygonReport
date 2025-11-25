import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Brain, Clock, Users, CheckCircle, AlertTriangle, ExternalLink } from "lucide-react";
import heroImage from "@assets/generated_images/blockchain_security_shield_hero_image.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Hero Background Image with Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroImage} 
            alt="AI-powered blockchain security visualization" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/90 via-blue-900/80 to-black/90" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
          <Badge 
            variant="outline" 
            className="mb-6 bg-primary/10 border-primary/20 text-primary-foreground backdrop-blur-sm"
            data-testid="badge-polygon-network"
          >
            Powered by Polygon Mainnet
          </Badge>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6">
            Protect Your Polygon Wallet<br />from Scams
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-200 mb-12 max-w-3xl mx-auto">
            AI-powered security analysis detects scam tokens, rug-pulls, and suspicious contracts before they drain your funds.
            Get instant risk assessments with human-readable explanations.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/dashboard">
              <Button 
                size="lg" 
                className="min-h-12 text-lg bg-primary/90 hover:bg-primary backdrop-blur-sm"
                data-testid="button-connect-analyze"
              >
                Connect Wallet & Analyze
              </Button>
            </Link>
            <Link href="#features">
              <Button 
                size="lg" 
                variant="outline" 
                className="min-h-12 text-lg border-white/20 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap gap-6 justify-center text-sm text-gray-300">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>No Private Keys Required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>Read-Only Analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span>AI-Powered Detection</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4" data-testid="text-features-heading">
              Comprehensive Security Analysis
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Advanced AI combines with on-chain heuristics to give you complete protection
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate" data-testid="card-feature-realtime">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Real-Time Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Instant risk assessment of all tokens in your wallet. Know exactly what you're holding in seconds.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-ai">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>AI-Powered Detection</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  GPT-5 AI analyzes contract patterns and provides human-readable explanations of security risks.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-monitoring">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Transaction Monitoring</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Track wallet history and identify suspicious transactions or unusual approval patterns.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover-elevate" data-testid="card-feature-community">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Community Protection</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Share security reports with friends and help protect the entire Polygon community from scams.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground">
              Three simple steps to protect your wallet
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-2xl font-semibold mb-4">Connect Wallet</h3>
              <p className="text-muted-foreground">
                Connect your MetaMask or WalletConnect-compatible wallet to Polygon mainnet. We never ask for private keys.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-2xl font-semibold mb-4">Analyze Holdings</h3>
              <p className="text-muted-foreground">
                Our AI analyzes all your tokens for ownership concentration, liquidity risks, and suspicious contract patterns.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-2xl font-semibold mb-4">Review Risk Report</h3>
              <p className="text-muted-foreground">
                Get clear, actionable recommendations. Remove approvals, exit risky positions, or share reports with your community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Trust Section */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Security-First Design
              </h2>
              <p className="text-xl text-muted-foreground mb-8">
                Your safety is our priority. We've built AI Wallet Guard with industry-leading security practices.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Never Requests Private Keys</h3>
                    <p className="text-muted-foreground">We only use wallet connection via browser extensions. Your keys stay secure in your wallet.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Read-Only Blockchain Analysis</h3>
                    <p className="text-muted-foreground">We never sign transactions or modify your wallet. All analysis is read-only.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Open-Source Verification</h3>
                    <p className="text-muted-foreground">Our codebase is open for community review. Transparency builds trust.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Privacy-First Approach</h3>
                    <p className="text-muted-foreground">We analyze public blockchain data only. No personal information collected.</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Button variant="outline" className="gap-2" asChild data-testid="link-security-docs">
                  <a href="https://github.com/ai-wallet-guard" target="_blank" rel="noopener noreferrer">
                    View Security Documentation
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <Card className="p-8 bg-card border-2">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-green-500" />
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold text-foreground">10,000+</div>
                      <div className="text-sm text-muted-foreground">Wallets Protected</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-yellow-500/10 flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold text-foreground">2,500+</div>
                      <div className="text-sm text-muted-foreground">Scam Tokens Flagged</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold text-foreground">{'< 15s'}</div>
                      <div className="text-sm text-muted-foreground">Average Analysis Time</div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Product</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
                <li><Link href="/history" className="hover:text-foreground transition-colors">Analysis History</Link></li>
                <li><a href="https://github.com/ai-wallet-guard" className="hover:text-foreground transition-colors">GitHub</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Resources</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="/api-docs" className="hover:text-foreground transition-colors">API Documentation</a></li>
                <li><a href="/architecture" className="hover:text-foreground transition-colors">Architecture</a></li>
                <li><a href="/roadmap" className="hover:text-foreground transition-colors">Roadmap</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Community</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="https://twitter.com/AIWalletGuard" className="hover:text-foreground transition-colors">Twitter</a></li>
                <li><a href="https://discord.gg/ai-wallet-guard" className="hover:text-foreground transition-colors">Discord</a></li>
                <li><a href="https://github.com/ai-wallet-guard/issues" className="hover:text-foreground transition-colors">Report Issue</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-4">Legal</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="/security" className="hover:text-foreground transition-colors">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span>Built on Polygon</span>
            </div>
            <div>
              &copy; 2025 AI Wallet Guard. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
