import { Heart, Store } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="bg-foreground text-white mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="gradient-pink-purple rounded-xl p-1.5">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                TrendyWear
              </span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              India's most loved fashion marketplace. Shop trendy, save big!
              From sarees to streetwear — we've got it all.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-white">Shop</h4>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                "Women",
                "Men",
                "Kids",
                "Home & Kitchen",
                "Beauty",
                "Electronics",
              ].map((cat) => (
                <li key={cat}>
                  <span className="hover:text-white transition-colors cursor-pointer">
                    {cat}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-white">Sell</h4>
            <ul className="space-y-2 text-sm text-white/70">
              {[
                "Become a Seller",
                "Seller Dashboard",
                "Upload Products",
                "Manage Orders",
              ].map((item) => (
                <li key={item}>
                  <span className="hover:text-white transition-colors cursor-pointer">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/50 text-sm">
            © {year}. Built with{" "}
            <Heart className="w-3.5 h-3.5 inline text-primary fill-primary" />{" "}
            using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <div className="flex items-center gap-4 text-xs text-white/40">
            <span>Secure Payments</span>
            <span>•</span>
            <span>Express Delivery</span>
            <span>•</span>
            <span>Easy Returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
