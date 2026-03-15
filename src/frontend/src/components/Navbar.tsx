import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  Store,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface NavbarProps {
  onSearch?: (q: string) => void;
  searchQuery?: string;
}

export default function Navbar({ onSearch, searchQuery = "" }: NavbarProps) {
  const { login, clear, isInitializing, isLoggingIn } = useInternetIdentity();
  const { isAuthenticated, isSeller, role, setRole } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleLogout = () => {
    clear();
    setRole(null);
    navigate({ to: "/" });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(localSearch);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center h-16 gap-4">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.link"
            className="flex items-center gap-2 shrink-0"
          >
            <div className="gradient-pink-purple rounded-xl p-1.5">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-gradient">
              TrendyWear
            </span>
          </Link>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-lg"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                data-ocid="nav.search_input"
                type="text"
                placeholder="Search for clothes, accessories..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-border bg-muted/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-2">
            {/* Cart */}
            <Link to="/cart" data-ocid="nav.link">
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs gradient-pink-purple text-white border-0">
                    {totalItems}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Seller Portal */}
            {isAuthenticated && isSeller && (
              <Link to="/seller/dashboard" data-ocid="nav.link">
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden md:flex border-primary/30 text-primary hover:bg-primary/5"
                >
                  <Store className="w-4 h-4 mr-1" />
                  Seller
                </Button>
              </Link>
            )}

            {/* Auth */}
            {!isAuthenticated ? (
              <Button
                data-ocid="nav.primary_button"
                onClick={login}
                disabled={isInitializing || isLoggingIn}
                className="gradient-pink-purple text-white hover:opacity-90 transition-opacity"
                size="sm"
              >
                {isLoggingIn ? "Connecting..." : "Login"}
              </Button>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild data-ocid="nav.dropdown_menu">
                  <Button variant="ghost" size="icon">
                    <User className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem asChild data-ocid="nav.link">
                    <Link
                      to={
                        role === "seller"
                          ? "/seller/dashboard"
                          : "/buyer/orders"
                      }
                      className="cursor-pointer"
                    >
                      {role === "seller" ? (
                        <>
                          <Store className="w-4 h-4 mr-2" />
                          Dashboard
                        </>
                      ) : (
                        <>
                          <User className="w-4 h-4 mr-2" />
                          My Orders
                        </>
                      )}
                    </Link>
                  </DropdownMenuItem>
                  {role === "seller" && (
                    <DropdownMenuItem asChild data-ocid="nav.link">
                      <Link to="/seller/profile" className="cursor-pointer">
                        <Store className="w-4 h-4 mr-2" />
                        Shop Profile
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="text-destructive cursor-pointer"
                    data-ocid="nav.button"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-ocid="nav.toggle"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile search */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-border">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  data-ocid="nav.search_input"
                  type="text"
                  placeholder="Search products..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-full border border-border bg-muted/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </form>
            {isAuthenticated && isSeller && (
              <Link
                to="/seller/dashboard"
                data-ocid="nav.link"
                className="flex items-center gap-2 mt-3 text-sm font-medium text-primary"
              >
                <Store className="w-4 h-4" />
                Seller Dashboard
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
