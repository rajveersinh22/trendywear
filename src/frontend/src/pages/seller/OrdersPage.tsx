import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, Loader2, Package, Truck, Zap } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { T, T__1 } from "../../backend";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useOrdersBySeller,
  useUpdateOrderStatus,
} from "../../hooks/useQueries";
import { formatPrice } from "../../utils/imageUtils";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

const NEXT_STATUS: Partial<Record<T, T[]>> = {
  [T.pending]: [T.confirmed, T.cancelled],
  [T.confirmed]: [T.shipped],
  [T.shipped]: [T.delivered],
};

const STATUS_LABELS: Record<T, string> = {
  [T.pending]: "Pending",
  [T.confirmed]: "Confirmed",
  [T.shipped]: "Shipped",
  [T.delivered]: "Delivered",
  [T.cancelled]: "Cancelled",
};

export default function SellerOrdersPage() {
  const { identity } = useInternetIdentity();
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const principal = identity?.getPrincipal() || null;

  const { data: orders = [], isLoading } = useOrdersBySeller(principal);
  const updateStatus = useUpdateOrderStatus();

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const handleStatusChange = async (orderId: string, status: T) => {
    try {
      await updateStatus.mutateAsync({ orderId, status });
      toast.success(`Order marked as ${STATUS_LABELS[status]}`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">
          Customer Orders
        </h1>

        {isLoading ? (
          <div
            data-ocid="sellerorders.loading_state"
            className="flex items-center justify-center py-20"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : orders.length === 0 ? (
          <div
            data-ocid="sellerorders.empty_state"
            className="text-center py-20"
          >
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-display font-bold mb-2">
              No orders yet
            </h2>
            <p className="text-muted-foreground">
              Orders from customers will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4" data-ocid="sellerorders.list">
            {orders.map((order, idx) => {
              const nextStatuses = NEXT_STATUS[order.status as T] || [];
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  data-ocid={`sellerorders.item.${idx + 1}`}
                  className="bg-card rounded-2xl border border-border p-5"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                    <div>
                      <div className="font-semibold">
                        Order #{order.id.slice(0, 8)}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {order.deliveryType === T__1.express ? (
                          <span className="flex items-center gap-1 text-xs text-accent font-medium">
                            <Zap className="w-3 h-3" />
                            Express
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Truck className="w-3 h-3" />
                            Standard
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-primary">
                        {formatPrice(order.total)}
                      </span>
                      {nextStatuses.length > 0 ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            asChild
                            data-ocid={`sellerorders.dropdown_menu.${idx + 1}`}
                          >
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                            >
                              <Badge
                                className={`border ${STATUS_COLORS[order.status] || ""}`}
                              >
                                {order.status}
                              </Badge>
                              <ChevronDown className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {nextStatuses.map((s) => (
                              <DropdownMenuItem
                                key={s}
                                data-ocid={`sellerorders.button.${idx + 1}`}
                                onClick={() => handleStatusChange(order.id, s)}
                              >
                                Mark as {STATUS_LABELS[s]}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <Badge
                          className={`border ${STATUS_COLORS[order.status] || ""}`}
                        >
                          {order.status}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="text-sm text-muted-foreground mb-2">
                    <span className="font-medium text-foreground">
                      Ship to:{" "}
                    </span>
                    {order.shippingAddress}
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {order.items.map((item) => (
                      <span
                        key={item.product}
                        className="text-xs px-2 py-1 bg-muted rounded-full"
                      >
                        {item.product.slice(0, 8)}... ×{" "}
                        {item.quantity.toString()}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
