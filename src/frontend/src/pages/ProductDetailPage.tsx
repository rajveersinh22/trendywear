import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronLeft,
  Package,
  Shield,
  ShoppingCart,
  Truck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { T__1 } from "../backend";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useCart } from "../contexts/CartContext";
import { useProduct, useSellerProfile } from "../hooks/useQueries";
import { formatPrice, getImageUrl } from "../utils/imageUtils";

export default function ProductDetailPage() {
  const { productId } = useParams({ from: "/product/$productId" });
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(productId);
  const { addItem, updateDeliveryType } = useCart();

  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [activeImg, setActiveImg] = useState(0);
  const [deliveryChoice, setDeliveryChoice] = useState<T__1>(T__1.standard);
  const [quantity, setQuantity] = useState(1);

  const { data: sellerProfile } = useSellerProfile(product?.seller || null);

  useEffect(() => {
    if (product?.imageIds?.length) {
      Promise.all(product.imageIds.map(getImageUrl)).then(setImageUrls);
    }
  }, [product?.imageIds]);

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) addItem(product);
    updateDeliveryType(product.id, deliveryChoice);
    toast.success(`${product.title} added to cart!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div
          className="container mx-auto px-4 py-8"
          data-ocid="product.loading_state"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div
          className="flex-1 flex items-center justify-center"
          data-ocid="product.error_state"
        >
          <div className="text-center">
            <div className="text-5xl mb-3">😔</div>
            <h2 className="text-xl font-bold mb-2">Product not found</h2>
            <Button
              type="button"
              onClick={() => navigate({ to: "/" })}
              className="gradient-pink-purple text-white mt-4"
              data-ocid="product.button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <button
          type="button"
          data-ocid="product.button"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Shopping
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-3">
            <motion.div
              key={activeImg}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="aspect-square rounded-3xl overflow-hidden bg-muted"
            >
              {imageUrls[activeImg] ? (
                <img
                  src={imageUrls[activeImg]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center gradient-pink-purple opacity-20">
                  <ShoppingCart className="w-24 h-24 text-white" />
                </div>
              )}
            </motion.div>

            {imageUrls.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {imageUrls.map((url) => (
                  <button
                    key={url}
                    type="button"
                    data-ocid="product.button"
                    onClick={() => setActiveImg(imageUrls.indexOf(url))}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      imageUrls.indexOf(url) === activeImg
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="space-y-5">
            <div>
              <Badge className="mb-2 bg-primary/10 text-primary border-primary/20">
                {product.category}
              </Badge>
              <h1 className="text-2xl md:text-3xl font-display font-bold">
                {product.title}
              </h1>
            </div>

            <div className="text-3xl font-display font-bold text-primary">
              {formatPrice(product.price)}
            </div>

            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>

            {/* Stock */}
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-muted-foreground" />
              {product.stock === 0n ? (
                <span className="text-destructive font-medium">
                  Out of Stock
                </span>
              ) : product.stock <= 5n ? (
                <span className="text-accent font-medium">
                  Only {product.stock.toString()} left in stock!
                </span>
              ) : (
                <span className="text-green-600 font-medium">
                  In Stock ({product.stock.toString()} available)
                </span>
              )}
            </div>

            {/* Seller info */}
            {sellerProfile && (
              <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                <div className="flex items-center gap-2">
                  <div className="gradient-pink-purple rounded-full w-8 h-8 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {sellerProfile.shopName[0]}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">
                      {sellerProfile.shopName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Verified Seller
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Delivery Options */}
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Delivery Options</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  data-ocid="product.radio"
                  onClick={() => setDeliveryChoice(T__1.standard)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    deliveryChoice === T__1.standard
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Truck className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Standard</span>
                  </div>
                  <div className="text-xs text-green-600 font-medium">FREE</div>
                  <div className="text-xs text-muted-foreground">
                    5-7 business days
                  </div>
                </button>

                <button
                  type="button"
                  data-ocid="product.radio"
                  onClick={() => setDeliveryChoice(T__1.express)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    deliveryChoice === T__1.express
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-accent/30"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-4 h-4 text-accent" />
                    <span className="font-medium text-sm">Express</span>
                  </div>
                  <div className="text-xs text-accent font-bold">+₹49</div>
                  <div className="text-xs text-muted-foreground">
                    1-2 business days
                  </div>
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">Qty:</span>
              <div className="flex items-center border border-border rounded-lg overflow-hidden">
                <button
                  type="button"
                  data-ocid="product.button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-1.5 hover:bg-muted transition-colors text-lg leading-none"
                >
                  −
                </button>
                <span className="px-4 py-1.5 font-medium text-sm border-x border-border">
                  {quantity}
                </span>
                <button
                  type="button"
                  data-ocid="product.button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Number(product.stock), q + 1))
                  }
                  className="px-3 py-1.5 hover:bg-muted transition-colors text-lg leading-none"
                >
                  +
                </button>
              </div>
            </div>

            <Button
              type="button"
              data-ocid="product.primary_button"
              size="lg"
              disabled={product.stock === 0n}
              onClick={handleAddToCart}
              className="w-full gradient-pink-purple text-white border-0 hover:opacity-90 h-12 text-base font-semibold"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {product.stock === 0n ? "Out of Stock" : "Add to Cart"}
            </Button>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-4 h-4" />
              Secure payment. Easy returns within 7 days.
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
