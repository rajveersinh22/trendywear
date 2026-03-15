import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";

import BuyerOrdersPage from "./pages/BuyerOrdersPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
// Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OrderSuccessPage from "./pages/OrderSuccessPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import SignupPage from "./pages/SignupPage";
import AddProductPage from "./pages/seller/AddProductPage";
import SellerDashboardPage from "./pages/seller/DashboardPage";
import EditProductPage from "./pages/seller/EditProductPage";
import SellerOrdersPage from "./pages/seller/OrdersPage";
import SellerProductsPage from "./pages/seller/ProductsPage";
import SellerProfilePage from "./pages/seller/ProfilePage";

// Root layout
const rootRoute = createRootRoute({
  component: () => (
    <AuthProvider>
      <CartProvider>
        <Outlet />
        <Toaster richColors position="top-right" />
      </CartProvider>
    </AuthProvider>
  ),
});

// Define routes
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginPage,
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signup",
  component: SignupPage,
});

const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/product/$productId",
  component: ProductDetailPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cart",
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout",
  component: CheckoutPage,
});

const orderSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/order-success",
  component: OrderSuccessPage,
  validateSearch: (search: Record<string, unknown>) => ({
    session_id: search.session_id as string | undefined,
  }),
});

const buyerOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/buyer/orders",
  component: BuyerOrdersPage,
});

const sellerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/dashboard",
  component: SellerDashboardPage,
});

const sellerProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/products",
  component: SellerProductsPage,
});

const addProductRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/add-product",
  component: AddProductPage,
});

const editProductRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/edit-product/$productId",
  component: EditProductPage,
});

const sellerOrdersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/orders",
  component: SellerOrdersPage,
});

const sellerProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/seller/profile",
  component: SellerProfilePage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  loginRoute,
  signupRoute,
  productDetailRoute,
  cartRoute,
  checkoutRoute,
  orderSuccessRoute,
  buyerOrdersRoute,
  sellerDashboardRoute,
  sellerProductsRoute,
  addProductRoute,
  editProductRoute,
  sellerOrdersRoute,
  sellerProfileRoute,
]);

const hashHistory = createHashHistory();

const router = createRouter({
  routeTree,
  history: hashHistory,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
