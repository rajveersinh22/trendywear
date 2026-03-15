import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@tanstack/react-router";
import { Edit2, Loader2, Package, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import Footer from "../../components/Footer";
import Navbar from "../../components/Navbar";
import { useAuth } from "../../contexts/AuthContext";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useDeleteProduct, useProductsBySeller } from "../../hooks/useQueries";
import { formatPrice } from "../../utils/imageUtils";

export default function SellerProductsPage() {
  const { identity } = useInternetIdentity();
  const { isSeller, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const principal = identity?.getPrincipal() || null;

  const { data: products = [], isLoading } = useProductsBySeller(principal);
  const deleteProduct = useDeleteProduct();

  if (!isAuthenticated || !isSeller) {
    navigate({ to: "/login" });
    return null;
  }

  const handleDelete = async (productId: string) => {
    try {
      await deleteProduct.mutateAsync(productId);
      toast.success("Product deleted successfully");
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <h1 className="text-2xl font-display font-bold">My Products</h1>
          <Link to="/seller/add-product" data-ocid="products.primary_button">
            <Button className="gradient-pink-purple text-white border-0 hover:opacity-90">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div
            data-ocid="products.loading_state"
            className="flex items-center justify-center py-20"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : products.length === 0 ? (
          <div data-ocid="products.empty_state" className="text-center py-20">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-display font-bold mb-2">
              No products yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Start uploading your fashion products!
            </p>
            <Link to="/seller/add-product">
              <Button
                className="gradient-pink-purple text-white border-0"
                data-ocid="products.primary_button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Product
              </Button>
            </Link>
          </div>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            data-ocid="products.list"
          >
            {products.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                data-ocid={`products.item.${idx + 1}`}
                className="bg-card rounded-2xl border border-border overflow-hidden"
              >
                <div className="aspect-video bg-muted relative overflow-hidden">
                  <div className="absolute inset-0 gradient-pink-purple opacity-20" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Package className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <Badge className="absolute top-2 left-2 bg-white/90 text-foreground border-0">
                    {product.category}
                  </Badge>
                  {product.stock === 0n && (
                    <Badge className="absolute top-2 right-2 bg-destructive/90 text-white border-0">
                      Out of Stock
                    </Badge>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="font-semibold mb-1 line-clamp-1">
                    {product.title}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between mb-4">
                    <span className="text-lg font-bold text-primary">
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Stock: {product.stock.toString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      to="/seller/edit-product/$productId"
                      params={{ productId: product.id }}
                      className="flex-1"
                      data-ocid={`products.edit_button.${idx + 1}`}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-primary/30 text-primary hover:bg-primary/5"
                      >
                        <Edit2 className="w-3.5 h-3.5 mr-1" />
                        Edit
                      </Button>
                    </Link>

                    <AlertDialog>
                      <AlertDialogTrigger
                        asChild
                        data-ocid={`products.open_modal_button.${idx + 1}`}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-destructive/30 text-destructive hover:bg-destructive/5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent data-ocid="products.dialog">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Product?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{product.title}". This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel data-ocid="products.cancel_button">
                            Cancel
                          </AlertDialogCancel>
                          <AlertDialogAction
                            data-ocid="products.confirm_button"
                            onClick={() => handleDelete(product.id)}
                            className="gradient-pink-purple text-white border-0"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
