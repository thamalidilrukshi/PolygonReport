import { createConfig, http } from 'wagmi';
import { polygon } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';

// Polygon RPC configuration - using public RPC as fallback
const polygonRpc = import.meta.env.VITE_POLYGON_RPC_URL || 'https://polygon-rpc.com';

export const wagmiConfig = createConfig({
  chains: [polygon],
  connectors: [
    injected({ target: 'metaMask' }),
    walletConnect({
      projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '123456789', // Replace with real project ID
      metadata: {
        name: 'AI Wallet Guard',
        description: 'Protect your Polygon wallet from scams with AI-powered security analysis',
        url: typeof window !== 'undefined' ? window.location.origin : 'https://ai-wallet-guard.com',
        icons: [typeof window !== 'undefined' ? `${window.location.origin}/favicon.png` : '']
      }
    })
  ],
  transports: {
    [polygon.id]: http(polygonRpc)
  }
});
