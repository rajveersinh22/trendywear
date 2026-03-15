import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, Store } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useSellerProfile,
  useUpdateSellerProfile,
} from "../../hooks/useQueries";

export default function SellerProfilePage() {
  const { identity } = useInternetIdentity();
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const principal = identity?.getPrincipal() || null;

  const { data: profile, isLoading } = useSellerProfile(principal);
  const updateProfile = useUpdateSellerProfile();

  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");

  useEffect(() => {
    if (profile) {
      setShopName(profile.shopName);
      setShopDescription(profile.shopDescription);
    }
  }, [profile]);

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({ shopName, shopDescription });
      toast.success("Shop profile updated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-xl">
        <h1 className="text-2xl font-display font-bold mb-6">Shop Profile</h1>

        {isLoading ? (
          <div
            data-ocid="profile.loading_state"
            className="flex items-center justify-center py-20"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-card rounded-2xl border border-border p-6 space-y-5"
          >
            <div className="flex items-center justify-center mb-2">
              <div className="gradient-pink-purple rounded-full w-20 h-20 flex items-center justify-center">
                <Store className="w-10 h-10 text-white" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="shopName">Shop Name</Label>
              <Input
                data-ocid="profile.input"
                id="shopName"
                placeholder="Your Shop Name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shopDesc">Shop Description</Label>
              <Textarea
                data-ocid="profile.textarea"
                id="shopDesc"
                placeholder="Tell customers about your shop, products, and what makes you special!"
                value={shopDescription}
                onChange={(e) => setShopDescription(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>

            <Button
              type="submit"
              data-ocid="profile.save_button"
              disabled={updateProfile.isPending}
              className="w-full gradient-pink-purple text-white border-0 hover:opacity-90 h-11"
            >
              {updateProfile.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Profile"
              )}
            </Button>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
