import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, ShoppingBag, Store } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (role === "seller") navigate({ to: "/seller/dashboard" });
      else if (role === "buyer") navigate({ to: "/" });
      else navigate({ to: "/signup" });
    }
  }, [isAuthenticated, role, navigate]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-3xl shadow-card p-8 w-full max-w-md border border-border"
      >
        <div className="text-center mb-8">
          <div className="inline-flex gradient-pink-purple rounded-2xl p-3 mb-4">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-gradient mb-2">
            TrendyWear
          </h1>
          <p className="text-muted-foreground">
            India's most loved fashion marketplace
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 text-center">
              <ShoppingBag className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="font-semibold text-sm">Buy</div>
              <div className="text-xs text-muted-foreground">
                Shop trendy fashion
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-secondary/5 border border-secondary/20 text-center">
              <Store className="w-8 h-8 text-secondary mx-auto mb-2" />
              <div className="font-semibold text-sm">Sell</div>
              <div className="text-xs text-muted-foreground">
                Grow your business
              </div>
            </div>
          </div>

          <Button
            data-ocid="login.primary_button"
            className="w-full gradient-pink-purple text-white hover:opacity-90 transition-opacity h-12 text-base font-semibold"
            onClick={login}
            disabled={isInitializing || isLoggingIn}
          >
            {isLoggingIn || isInitializing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              "Connect with Internet Identity"
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Secure & decentralized authentication powered by ICP
          </p>
        </div>
      </motion.div>
    </div>
  );
}
