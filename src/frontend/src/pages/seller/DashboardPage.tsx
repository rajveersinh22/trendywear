import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Loader2,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useOrdersBySeller, useProductsBySeller } from "../../hooks/useQueries";
import { formatPrice } from "../../utils/imageUtils";

export default function SellerDashboardPage() {
  const { identity } = useInternetIdentity();
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const principal = identity?.getPrincipal() || null;

  const { data: products = [], isLoading: productsLoading } =
    useProductsBySeller(principal);
  const { data: orders = [], isLoading: ordersLoading } =
    useOrdersBySeller(principal);

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0n);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;

  const isLoading = productsLoading || ordersLoading;

  const stats = [
    {
      label: "Total Products",
      value: products.length.toString(),
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Total Orders",
      value: orders.length.toString(),
      icon: ShoppingBag,
      color: "text-secondary",
      bg: "bg-secondary/10",
    },
    {
      label: "Revenue",
      value: formatPrice(totalRevenue),
      icon: TrendingUp,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Pending Orders",
      value: pendingOrders.toString(),
      icon: ShoppingBag,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold">
              Seller Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage your shop and products
            </p>
          </div>
          <Link to="/seller/add-product" data-ocid="dashboard.primary_button">
            <Button className="gradient-pink-purple text-white border-0 hover:opacity-90">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div
            data-ocid="dashboard.loading_state"
            className="flex items-center justify-center py-20"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-border shadow-xs">
                    <CardContent className="p-4">
                      <div
                        className={`inline-flex p-2 rounded-xl mb-3 ${stat.bg}`}
                      >
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className="text-2xl font-display font-bold">
                        {stat.value}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {stat.label}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[
                {
                  label: "My Products",
                  desc: "View and manage your listings",
                  to: "/seller/products",
                  icon: Package,
                  color: "text-primary",
                },
                {
                  label: "Orders",
                  desc: "View and process customer orders",
                  to: "/seller/orders",
                  icon: ShoppingBag,
                  color: "text-secondary",
                },
                {
                  label: "Shop Profile",
                  desc: "Update your shop information",
                  to: "/seller/profile",
                  icon: Settings,
                  color: "text-accent",
                },
              ].map((action) => (
                <Link
                  key={action.to}
                  to={action.to as any}
                  data-ocid="dashboard.link"
                >
                  <Card className="border-border shadow-xs hover:shadow-card-hover transition-shadow cursor-pointer group">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-3">
                        <action.icon className={`w-5 h-5 ${action.color}`} />
                        <CardTitle className="text-base group-hover:text-primary transition-colors">
                          {action.label}
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {action.desc}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Recent orders */}
            {orders.length > 0 && (
              <div>
                <h2 className="font-display font-bold text-lg mb-4">
                  Recent Orders
                </h2>
                <div className="space-y-3" data-ocid="dashboard.list">
                  {orders.slice(0, 5).map((order, idx) => (
                    <div
                      key={order.id}
                      data-ocid={`dashboard.item.${idx + 1}`}
                      className="bg-card rounded-xl border border-border p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-medium text-sm">
                          #{order.id.slice(0, 8)}
                        </div>
                        <div className="text-xs text-muted-foreground capitalize">
                          {order.status}
                        </div>
                      </div>
                      <div className="font-bold text-primary">
                        {formatPrice(order.total)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
