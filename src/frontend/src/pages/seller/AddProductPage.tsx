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
import { useNavigate } from "@tanstack/react-router";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useCreateProduct } from "../../hooks/useQueries";
import { uploadImage } from "../../utils/imageUtils";

const CATEGORIES = [
  "Women",
  "Men",
  "Kids",
  "Home & Kitchen",
  "Beauty",
  "Electronics",
];

interface ImagePreview {
  file: File;
  preview: string;
  uploading: boolean;
  blobId?: string;
  error?: string;
}

export default function AddProductPage() {
  const { identity } = useInternetIdentity();
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const createProduct = useCreateProduct();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [images, setImages] = useState<ImagePreview[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      uploading: false,
    }));
    setImages((prev) => [...prev, ...newImages].slice(0, 5));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const updated = [...prev];
      URL.revokeObjectURL(updated[idx].preview);
      updated.splice(idx, 1);
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity) return;

    setIsSubmitting(true);
    try {
      let imageIds: string[] = [];
      if (images.length > 0) {
        setImages((prev) => prev.map((img) => ({ ...img, uploading: true })));
        try {
          imageIds = await Promise.all(
            images.map((img) => uploadImage(img.file, identity)),
          );
        } catch (uploadErr) {
          console.warn("Image upload failed:", uploadErr);
          imageIds = [];
        }
        setImages((prev) => prev.map((img) => ({ ...img, uploading: false })));
      }

      const priceInPaise = Math.round(Number.parseFloat(price) * 100);

      await createProduct.mutateAsync({
        id: crypto.randomUUID(),
        title,
        description,
        category,
        price: BigInt(priceInPaise),
        stock: BigInt(Number.parseInt(stock)),
        imageIds,
        seller: identity.getPrincipal(),
      });

      toast.success("Product listed successfully!");
      navigate({ to: "/seller/products" });
    } catch (err: any) {
      toast.error(err.message || "Failed to add product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
        <button
          type="button"
          data-ocid="addproduct.button"
          onClick={() => navigate({ to: "/seller/products" })}
          className="text-sm text-muted-foreground hover:text-foreground mb-5 flex items-center gap-1"
        >
          ← Back to Products
        </button>

        <h1 className="text-2xl font-display font-bold mb-6">
          Add New Product
        </h1>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="bg-card rounded-2xl border border-border p-6 space-y-5"
        >
          <div className="space-y-2">
            <Label>
              Product Images{" "}
              <span className="text-muted-foreground text-xs">(max 5)</span>
            </Label>
            <div className="flex flex-wrap gap-3">
              {images.map((img, i) => (
                <div
                  key={img.preview}
                  className="relative w-24 h-24 rounded-xl overflow-hidden border border-border"
                >
                  <img
                    src={img.preview}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  {img.uploading && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                  )}
                  <button
                    type="button"
                    data-ocid={`addproduct.delete_button.${i + 1}`}
                    onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 text-white hover:bg-black/80"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}

              {images.length < 5 && (
                <button
                  type="button"
                  data-ocid="addproduct.upload_button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-1 text-muted-foreground"
                >
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-xs">Add Photo</span>
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageSelect}
              data-ocid="addproduct.dropzone"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">
              Product Title <span className="text-destructive">*</span>
            </Label>
            <Input
              data-ocid="addproduct.input"
              id="title"
              placeholder="e.g. Embroidered Kurti for Women"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description <span className="text-destructive">*</span>
            </Label>
            <Textarea
              data-ocid="addproduct.textarea"
              id="description"
              placeholder="Describe your product - material, size, colors, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="space-y-2">
            <Label>
              Category <span className="text-destructive">*</span>
            </Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger data-ocid="addproduct.select">
                <SelectValue placeholder="Select a category" />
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
              <Label htmlFor="price">
                Price (₹) <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  ₹
                </span>
                <Input
                  data-ocid="addproduct.input"
                  id="price"
                  type="number"
                  placeholder="499"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="1"
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stock">
                Stock Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                data-ocid="addproduct.input"
                id="stock"
                type="number"
                placeholder="100"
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
              data-ocid="addproduct.cancel_button"
              onClick={() => navigate({ to: "/seller/products" })}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="addproduct.submit_button"
              disabled={isSubmitting}
              className="flex-1 gradient-pink-purple text-white border-0 hover:opacity-90"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  List Product
                </>
              )}
            </Button>
          </div>
        </motion.form>
      </main>
      <Footer />
    </div>
  );
}
