import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { CreditCard, Loader2, MapPin, Truck, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { T__1 } from "../backend";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { useCreateCheckoutSession } from "../hooks/useQueries";
import { formatPrice } from "../utils/imageUtils";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, total, subtotal, deliveryFee, clearCart } = useCart();
  const createSession = useCreateCheckoutSession();

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    try {
      const shoppingItems = items.map((item) => ({
        productName: item.product.title,
        currency: "inr",
        quantity: BigInt(item.quantity),
        priceInCents: item.product.price,
        productDescription: item.product.description.slice(0, 200),
      }));

      const origin = window.location.origin;
      const successUrl = `${origin}/#/order-success`;
      const cancelUrl = `${origin}/#/cart`;

      const sessionUrl = await createSession.mutateAsync({
        items: shoppingItems,
        successUrl,
        cancelUrl,
      });

      clearCart();
      window.location.href = sessionUrl;
    } catch (err: any) {
      toast.error(err.message || "Payment setup failed. Please try again.");
    }
  };

  if (items.length === 0) {
    navigate({ to: "/cart" });
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-display font-bold mb-6">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="bg-card rounded-2xl border border-border p-6">
              <div className="flex items-center gap-2 mb-5">
                <MapPin className="w-5 h-5 text-primary" />
                <h2 className="font-display font-bold text-lg">
                  Shipping Address
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      data-ocid="checkout.input"
                      id="fullName"
                      placeholder="Priya Sharma"
                      value={address.fullName}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, fullName: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      data-ocid="checkout.input"
                      id="phone"
                      placeholder="9876543210"
                      value={address.phone}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, phone: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="street">Street Address</Label>
                  <Textarea
                    data-ocid="checkout.textarea"
                    id="street"
                    placeholder="House No, Street, Area"
                    value={address.street}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, street: e.target.value }))
                    }
                    required
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      data-ocid="checkout.input"
                      id="city"
                      placeholder="Mumbai"
                      value={address.city}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, city: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      data-ocid="checkout.input"
                      id="state"
                      placeholder="Maharashtra"
                      value={address.state}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, state: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pincode">PIN Code</Label>
                    <Input
                      data-ocid="checkout.input"
                      id="pincode"
                      placeholder="400001"
                      value={address.pincode}
                      onChange={(e) =>
                        setAddress((a) => ({ ...a, pincode: e.target.value }))
                      }
                      required
                    />
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">Payment</h3>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 border border-border text-sm text-muted-foreground mb-4">
                    You'll be redirected to Stripe's secure payment page to
                    complete your purchase. We accept Visa, Mastercard, UPI, and
                    NetBanking.
                  </div>
                </div>

                <Button
                  data-ocid="checkout.submit_button"
                  type="submit"
                  disabled={createSession.isPending}
                  className="w-full gradient-pink-purple text-white border-0 hover:opacity-90 h-12 text-base font-semibold"
                >
                  {createSession.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 mr-2" />
                      Pay {formatPrice(total)}
                    </>
                  )}
                </Button>
              </form>
            </div>
          </motion.div>

          <div>
            <div
              className="bg-card rounded-2xl border border-border p-6 sticky top-24"
              data-ocid="checkout.panel"
            >
              <h2 className="font-display font-bold text-lg mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex justify-between text-sm"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="truncate font-medium">
                        {item.product.title}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {item.deliveryType === T__1.express ? (
                          <>
                            <Zap className="w-3 h-3 text-accent" />
                            Express
                          </>
                        ) : (
                          <>
                            <Truck className="w-3 h-3" />
                            Standard
                          </>
                        )}
                        <span>× {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-medium ml-2">
                      {formatPrice(item.product.price * BigInt(item.quantity))}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery</span>
                  <span
                    className={
                      deliveryFee > 0n ? "text-accent" : "text-green-600"
                    }
                  >
                    {deliveryFee > 0n ? `+${formatPrice(deliveryFee)}` : "FREE"}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-border pt-2">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
