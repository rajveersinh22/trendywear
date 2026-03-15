import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useProduct, useUpdateProduct } from "../../hooks/useQueries";

const CATEGORIES = [
  "Women",
  "Men",
  "Kids",
  "Home & Kitchen",
  "Beauty",
  "Electronics",
];

export default function EditProductPage() {
  const { productId } = useParams({ from: "/seller/edit-product/$productId" });
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { data: product, isLoading } = useProduct(productId);
  const updateProduct = useUpdateProduct();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  useEffect(() => {
    if (product) {
      setTitle(product.title);
      setDescription(product.description);
      setCategory(product.category);
      setPrice((Number(product.price) / 100).toString());
      setStock(product.stock.toString());
    }
  }, [product]);

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;

    try {
      const priceInPaise = Math.round(Number.parseFloat(price) * 100);
      await updateProduct.mutateAsync({
        ...product,
        title,
        description,
        category,
        price: BigInt(priceInPaise),
        stock: BigInt(Number.parseInt(stock)),
      });
      toast.success("Product updated successfully!");
      navigate({ to: "/seller/products" });
    } catch (err: any) {
      toast.error(err.message || "Failed to update product");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div
          className="flex-1 flex items-center justify-center"
          data-ocid="editproduct.loading_state"
        >
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <button
          type="button"
          data-ocid="editproduct.button"
          onClick={() => navigate({ to: "/seller/products" })}
          className="text-sm text-muted-foreground hover:text-foreground mb-5 flex items-center gap-1"
        >
          ← Back to Products
        </button>

        <h1 className="text-2xl font-display font-bold mb-6">Edit Product</h1>

        <form
          onSubmit={handleSubmit}
          className="bg-card rounded-2xl border border-border p-6 space-y-5"
        >
          <div className="space-y-2">
            <Label htmlFor="title">Product Title</Label>
            <Input
              data-ocid="editproduct.input"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              data-ocid="editproduct.textarea"
              id="desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger data-ocid="editproduct.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹)</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  ₹
                </span>
                <Input
                  data-ocid="editproduct.input"
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="1"
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock Quantity</Label>
              <Input
                data-ocid="editproduct.input"
                id="stock"
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                required
                min="0"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              data-ocid="editproduct.cancel_button"
              onClick={() => navigate({ to: "/seller/products" })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="editproduct.submit_button"
              disabled={updateProduct.isPending}
              className="flex-1 gradient-pink-purple text-white border-0 hover:opacity-90"
            >
              {updateProduct.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
