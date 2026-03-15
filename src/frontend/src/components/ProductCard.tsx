import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ShoppingCart, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Product } from "../backend";
import { useCart } from "../contexts/CartContext";
import { formatPrice, getImageUrl } from "../utils/imageUtils";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product.imageIds.length > 0) {
      getImageUrl(product.imageIds[0])
        .then(setImageUrl)
        .catch(() => {});
    }
  }, [product.imageIds]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover card-hover border border-border/50"
    >
      <Link to="/product/$productId" params={{ productId: product.id }}>
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          {imageUrl && !imgError ? (
            <img
              src={imageUrl}
              alt={product.title}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center gradient-pink-purple opacity-30">
              <ShoppingCart className="w-12 h-12 text-white" />
            </div>
          )}

          <Badge className="absolute top-2 left-2 text-xs bg-white/90 text-foreground border-0 shadow-sm">
            {product.category}
          </Badge>

          {product.stock <= 5n && product.stock > 0n && (
            <Badge className="absolute top-2 right-2 text-xs bg-accent text-accent-foreground border-0">
              Only {product.stock.toString()} left!
            </Badge>
          )}
          {product.stock === 0n && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Sold Out</span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-3">
        <Link to="/product/$productId" params={{ productId: product.id }}>
          <h3 className="font-semibold text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-foreground">
              {formatPrice(product.price)}
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              <Zap className="w-3 h-3 text-accent" />
              <span className="text-xs text-accent font-medium">
                Express Available
              </span>
            </div>
          </div>

          <Button
            size="sm"
            type="button"
            disabled={product.stock === 0n}
            onClick={(e) => {
              e.preventDefault();
              addItem(product);
            }}
            className="gradient-pink-purple text-white border-0 hover:opacity-90 transition-opacity shrink-0"
            data-ocid="product.primary_button"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
