import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { T__1 } from "../backend";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { formatPrice } from "../utils/imageUtils";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    updateDeliveryType,
    subtotal,
    deliveryFee,
    total,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate({ to: "/login" });
    } else {
      navigate({ to: "/checkout" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">Your Cart</h1>

        {items.length === 0 ? (
          <div data-ocid="cart.empty_state" className="text-center py-20">
            <div className="text-7xl mb-4">🛍️</div>
            <h2 className="text-2xl font-display font-bold mb-2">
              Your cart is empty
            </h2>
            <p className="text-muted-foreground mb-8">
              Looks like you haven't added anything yet!
            </p>
            <Link to="/">
              <Button
                className="gradient-pink-purple text-white border-0 h-11 px-8"
                data-ocid="cart.primary_button"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4" data-ocid="cart.list">
              <AnimatePresence>
                {items.map((item, idx) => (
                  <motion.div
                    key={item.product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    data-ocid={`cart.item.${idx + 1}`}
                    className="bg-card rounded-2xl p-4 border border-border flex gap-4"
                  >
                    <div className="w-20 h-24 rounded-xl overflow-hidden bg-muted shrink-0">
                      <div className="w-full h-full gradient-pink-purple opacity-30" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <h3 className="font-semibold text-sm line-clamp-2">
                          {item.product.title}
                        </h3>
                        <button
                          type="button"
                          data-ocid={`cart.delete_button.${idx + 1}`}
                          onClick={() => removeItem(item.product.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-primary font-bold mt-1">
                        {formatPrice(item.product.price)}
                      </div>

                      <div className="flex gap-2 mt-2">
                        <button
                          type="button"
                          data-ocid={`cart.toggle.${idx + 1}`}
                          onClick={() =>
                            updateDeliveryType(item.product.id, T__1.standard)
                          }
                          className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition-all ${
                            item.deliveryType === T__1.standard
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border text-muted-foreground hover:border-primary/30"
                          }`}
                        >
                          <Truck className="w-3 h-3" />
                          Standard
                        </button>
                        <button
                          type="button"
                          data-ocid={`cart.toggle.${idx + 1}`}
                          onClick={() =>
                            updateDeliveryType(item.product.id, T__1.express)
                          }
                          className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition-all ${
                            item.deliveryType === T__1.express
                              ? "border-accent bg-accent/10 text-accent"
                              : "border-border text-muted-foreground hover:border-accent/30"
                          }`}
                        >
                          <Zap className="w-3 h-3" />
                          Express +₹49
                        </button>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <button
                          type="button"
                          data-ocid={`cart.button.${idx + 1}`}
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-sm font-semibold w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          data-ocid={`cart.button.${idx + 1}`}
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-muted transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <span className="ml-auto text-sm text-muted-foreground">
                          ={" "}
                          {formatPrice(
                            item.product.price * BigInt(item.quantity),
                          )}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
              <div
                className="bg-card rounded-2xl border border-border p-5 sticky top-24"
                data-ocid="cart.panel"
              >
                <h2 className="font-display font-bold text-lg mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span
                      className={
                        deliveryFee > 0n
                          ? "text-accent font-medium"
                          : "text-green-600 font-medium"
                      }
                    >
                      {deliveryFee > 0n
                        ? `+${formatPrice(deliveryFee)}`
                        : "FREE"}
                    </span>
                  </div>
                  {items.some((i) => i.deliveryType === T__1.express) && (
                    <div className="flex items-center gap-1 text-xs text-accent">
                      <Zap className="w-3 h-3" />
                      Express delivery selected
                    </div>
                  )}
                  <div className="border-t border-border pt-3 flex justify-between">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-lg text-primary">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  data-ocid="cart.primary_button"
                  className="w-full gradient-pink-purple text-white border-0 hover:opacity-90 h-11 mt-5 font-semibold"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                <div className="flex flex-wrap gap-2 mt-3 justify-center">
                  {["Visa", "Mastercard", "UPI", "NetBanking"].map((m) => (
                    <Badge key={m} variant="outline" className="text-xs">
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
