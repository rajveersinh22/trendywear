import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Loader2,
  Package,
  Truck,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { T, T__1 } from "../backend";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCancelOrder, useOrdersByBuyer } from "../hooks/useQueries";
import { formatPrice } from "../utils/imageUtils";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

export default function BuyerOrdersPage() {
  const { identity } = useInternetIdentity();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const principal = identity?.getPrincipal() || null;

  const { data: orders = [], isLoading } = useOrdersByBuyer(principal);
  const cancelOrder = useCancelOrder();

  if (!isAuthenticated) {
    navigate({ to: "/login" });
    return null;
  }

  const handleCancel = async (orderId: string) => {
    try {
      await cancelOrder.mutateAsync(orderId);
      toast.success("Order cancelled successfully");
    } catch {
      toast.error("Failed to cancel order");
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === "pending") return <AlertCircle className="w-3.5 h-3.5" />;
    if (status === "shipped") return <Truck className="w-3.5 h-3.5" />;
    if (status === "cancelled") return <XCircle className="w-3.5 h-3.5" />;
    return <Package className="w-3.5 h-3.5" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">My Orders</h1>

        {isLoading ? (
          <div
            data-ocid="orders.loading_state"
            className="flex items-center justify-center py-20"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <div data-ocid="orders.empty_state" className="text-center py-20">
            <div className="text-7xl mb-4">📦</div>
            <h2 className="text-xl font-display font-bold mb-2">
              No orders yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Start shopping to see your orders here!
            </p>
            <Button
              type="button"
              data-ocid="orders.primary_button"
              onClick={() => navigate({ to: "/" })}
              className="gradient-pink-purple text-white border-0"
            >
              Start Shopping
            </Button>
          </div>
        ) : (
          <div className="space-y-4" data-ocid="orders.list">
            {orders.map((order, idx) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                data-ocid={`orders.item.${idx + 1}`}
                className="bg-card rounded-2xl border border-border p-5"
              >
                <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                  <div>
                    <div className="font-semibold">
                      Order #{order.id.slice(0, 8)}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {order.deliveryType === T__1.express ? (
                        <span className="flex items-center gap-1 text-xs text-accent font-medium">
                          <Zap className="w-3 h-3" />
                          Express Delivery
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Truck className="w-3 h-3" />
                          Standard Delivery
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      className={`flex items-center gap-1 border ${STATUS_COLORS[order.status] || ""}`}
                    >
                      {getStatusIcon(order.status)}
                      {order.status}
                    </Badge>
                    <span className="font-bold text-primary">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <div className="text-sm text-muted-foreground mb-3">
                  <span className="font-medium">Shipping to: </span>
                  {order.shippingAddress}
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-4">
                  {order.items.map((item) => (
                    <span
                      key={item.product}
                      className="px-2 py-1 bg-muted rounded-full"
                    >
                      {item.product.slice(0, 8)}... × {item.quantity.toString()}
                    </span>
                  ))}
                </div>

                {order.status === T.pending && (
                  <Button
                    type="button"
                    data-ocid={`orders.delete_button.${idx + 1}`}
                    variant="outline"
                    size="sm"
                    className="text-destructive border-destructive/30 hover:bg-destructive/5"
                    onClick={() => handleCancel(order.id)}
                    disabled={cancelOrder.isPending}
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Cancel Order
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
