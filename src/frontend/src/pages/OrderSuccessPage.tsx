import { Button } from "@/components/ui/button";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle,
  Loader2,
  Package,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useStripeSessionStatus } from "../hooks/useQueries";

export default function OrderSuccessPage() {
  const search = useSearch({ from: "/order-success" }) as {
    session_id?: string;
  };
  const sessionId = search?.session_id || null;
  const navigate = useNavigate();

  const { data: status, isLoading } = useStripeSessionStatus(sessionId, true);

  const isCompleted = status?.__kind__ === "completed";
  const isFailed = status?.__kind__ === "failed";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-card rounded-3xl shadow-card p-8 max-w-md w-full text-center border border-border"
          data-ocid="order.panel"
        >
          {isLoading && !status ? (
            <div data-ocid="order.loading_state">
              <Loader2 className="w-16 h-16 text-primary mx-auto mb-4 animate-spin" />
              <h2 className="text-xl font-display font-bold mb-2">
                Processing Payment...
              </h2>
              <p className="text-muted-foreground">
                Please wait while we confirm your order.
              </p>
            </div>
          ) : isFailed ? (
            <div data-ocid="order.error_state">
              <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-display font-bold mb-2">
                Payment Failed
              </h2>
              <p className="text-muted-foreground mb-6">
                {(status as any)?.failed?.error ||
                  "Something went wrong with your payment."}
              </p>
              <Button
                data-ocid="order.primary_button"
                onClick={() => navigate({ to: "/cart" })}
                className="gradient-pink-purple text-white border-0"
              >
                Back to Cart
              </Button>
            </div>
          ) : (
            <div data-ocid="order.success_state">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
              >
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-display font-bold mb-2">
                Order Placed! 🎉
              </h2>
              <p className="text-muted-foreground mb-6">
                {isCompleted
                  ? "Your payment was successful! Your order is being prepared."
                  : "Your order has been placed successfully. You'll receive a confirmation shortly."}
              </p>

              <div className="p-4 rounded-2xl bg-muted/50 border border-border mb-6 text-left">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-semibold text-sm">
                      Track Your Order
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Updates will be sent to your registered email
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  data-ocid="order.secondary_button"
                  variant="outline"
                  className="flex-1"
                  asChild
                >
                  <Link to="/buyer/orders">My Orders</Link>
                </Button>
                <Button
                  data-ocid="order.primary_button"
                  className="flex-1 gradient-pink-purple text-white border-0"
                  asChild
                >
                  <Link to="/">
                    Keep Shopping <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
