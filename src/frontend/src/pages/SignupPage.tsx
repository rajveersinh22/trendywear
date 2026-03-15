import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2, ShoppingBag, Store } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole as BackendUserRole } from "../backend";
import { useAuth } from "../contexts/AuthContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAssignRole, useSaveProfile } from "../hooks/useQueries";

export default function SignupPage() {
  const { identity } = useInternetIdentity();
  const { setRole } = useAuth();
  const navigate = useNavigate();
  const saveProfile = useSaveProfile();
  const assignRole = useAssignRole();

  const [step, setStep] = useState<"role" | "profile">("role");
  const [selectedRole, setSelectedRole] = useState<"buyer" | "seller" | null>(
    null,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const isLoading = saveProfile.isPending || assignRole.isPending;

  const handleRoleSelect = (r: "buyer" | "seller") => {
    setSelectedRole(r);
    setStep("profile");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity || !selectedRole) return;

    try {
      const principal = identity.getPrincipal();
      await Promise.all([
        saveProfile.mutateAsync({ name: `${selectedRole}:${name}`, email }),
        assignRole.mutateAsync({ principal, role: BackendUserRole.user }),
      ]);
      setRole(selectedRole);
      toast.success(`Welcome to TrendyWear, ${name}!`);
      if (selectedRole === "seller") {
        navigate({ to: "/seller/dashboard" });
      } else {
        navigate({ to: "/" });
      }
    } catch (err: any) {
      toast.error(err.message || "Signup failed. Please try again.");
    }
  };

  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            Please connect your wallet first
          </p>
          <Button
            type="button"
            data-ocid="signup.primary_button"
            onClick={() => navigate({ to: "/login" })}
            className="gradient-pink-purple text-white"
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-3xl shadow-card p-8 w-full max-w-md border border-border"
      >
        <div className="text-center mb-6">
          <div className="inline-flex gradient-pink-purple rounded-2xl p-3 mb-3">
            <Store className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-gradient">
            Complete Your Profile
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tell us how you'd like to use TrendyWear
          </p>
        </div>

        {step === "role" && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-center mb-4">I want to...</p>
            <button
              type="button"
              data-ocid="signup.button"
              onClick={() => handleRoleSelect("buyer")}
              className="w-full p-5 rounded-2xl border-2 border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <ShoppingBag className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">Shop as a Buyer</div>
                  <div className="text-sm text-muted-foreground">
                    Browse and buy trending fashion
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </button>

            <button
              type="button"
              data-ocid="signup.button"
              onClick={() => handleRoleSelect("seller")}
              className="w-full p-5 rounded-2xl border-2 border-border hover:border-secondary/50 hover:bg-secondary/5 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                  <Store className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <div className="font-semibold">Sell as a Seller</div>
                  <div className="text-sm text-muted-foreground">
                    Upload products and grow your business
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 ml-auto text-muted-foreground group-hover:text-secondary transition-colors" />
              </div>
            </button>
          </div>
        )}

        {step === "profile" && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <button
              type="button"
              onClick={() => setStep("role")}
              className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4"
            >
              ← Back
            </button>

            <div className="space-y-2">
              <Label htmlFor="name">Your Name</Label>
              <Input
                data-ocid="signup.input"
                id="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                data-ocid="signup.input"
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <Button
              data-ocid="signup.submit_button"
              type="submit"
              disabled={isLoading}
              className="w-full gradient-pink-purple text-white hover:opacity-90 h-11"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                "Get Started"
              )}
            </Button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
