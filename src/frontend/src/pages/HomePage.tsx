import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Shield, TrendingUp, Truck, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { useAllProducts } from "../hooks/useQueries";

const CATEGORIES = [
  "All",
  "Women",
  "Men",
  "Kids",
  "Home & Kitchen",
  "Beauty",
  "Electronics",
];

const CATEGORY_ICONS: Record<string, string> = {
  All: "✨",
  Women: "👗",
  Men: "👔",
  Kids: "🧒",
  "Home & Kitchen": "🏠",
  Beauty: "💄",
  Electronics: "📱",
};

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: products = [], isLoading } = useAllProducts();

  const filtered = useMemo(() => {
    let list = products;
    if (activeCategory !== "All") {
      list = list.filter((p) => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    return list;
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar onSearch={setSearchQuery} searchQuery={searchQuery} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="h-64 md:h-80 bg-cover bg-center"
            style={{
              backgroundImage: `url('/assets/generated/hero-trendywear.dim_1200x480.jpg')`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/20" />
            <div className="relative h-full flex items-center">
              <div className="container mx-auto px-4">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <Badge className="mb-3 bg-accent/90 text-accent-foreground border-0 text-sm">
                    <Zap className="w-3.5 h-3.5 mr-1" />
                    New Arrivals Every Day
                  </Badge>
                  <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-3 leading-tight">
                    Shop Trendy,
                    <br />
                    Save Big!
                  </h1>
                  <p className="text-white/80 text-base mb-5 max-w-sm">
                    India's most loved fashion marketplace. Style that fits your
                    budget.
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    <Link to="/signup" data-ocid="hero.primary_button">
                      <Button className="gradient-pink-purple text-white border-0 hover:opacity-90 h-10">
                        Start Shopping <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                    <Link to="/signup" data-ocid="hero.secondary_button">
                      <Button
                        variant="outline"
                        className="bg-white/10 text-white border-white/40 hover:bg-white/20 h-10 backdrop-blur-sm"
                      >
                        Sell on TrendyWear
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Features bar */}
        <div className="bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-center gap-8 text-sm font-medium flex-wrap">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                <span>Express 1-2 Day Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>100% Authentic Products</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4" />
                <span>Free Shipping on ₹499+</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>Best Prices Guaranteed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category pills */}
        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-3 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                data-ocid="home.tab"
                onClick={() => setActiveCategory(cat)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? "gradient-pink-purple text-white shadow-md"
                    : "bg-card border border-border text-foreground hover:border-primary/40 hover:bg-primary/5"
                }`}
              >
                <span>{CATEGORY_ICONS[cat]}</span>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Products */}
        <div className="container mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-bold">
              {activeCategory === "All" ? "All Products" : activeCategory}
              {searchQuery && (
                <span className="text-muted-foreground text-base font-normal ml-2">
                  for "{searchQuery}"
                </span>
              )}
            </h2>
            {filtered.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {filtered.length} items
              </span>
            )}
          </div>

          {isLoading ? (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
              data-ocid="products.loading_state"
            >
              {Array.from({ length: 10 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
                <div key={i} className="space-y-2">
                  <Skeleton className="aspect-[3/4] rounded-2xl" />
                  <Skeleton className="h-4 w-3/4 rounded" />
                  <Skeleton className="h-4 w-1/2 rounded" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div data-ocid="products.empty_state" className="text-center py-20">
              <div className="text-6xl mb-4">🛍️</div>
              <h3 className="text-xl font-display font-bold mb-2">
                No products found
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery
                  ? `No products match "${searchQuery}". Try a different search.`
                  : `No products in ${activeCategory} yet. Be the first to sell!`}
              </p>
              <Link to="/signup">
                <Button
                  className="gradient-pink-purple text-white border-0"
                  data-ocid="home.primary_button"
                >
                  Start Selling
                </Button>
              </Link>
            </div>
          ) : (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
              data-ocid="products.list"
            >
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
