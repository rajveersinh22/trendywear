import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Authorization "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

actor {
  // Include Authorization extension
  let accessControlState = Authorization.initState();
  include MixinAuthorization(accessControlState);

  // Include Blob Storage extension
  include MixinStorage();

  module OrderStatus {
    public type T = {
      #pending;
      #confirmed;
      #shipped;
      #delivered;
      #cancelled;
    };
  };

  module DeliveryType {
    public type T = {
      #standard;
      #express;
    };
  };

  type ProductId = Text;
  type ShopId = Principal;

  public type Product = {
    id : ProductId;
    title : Text;
    description : Text;
    price : Nat;
    category : Text;
    stock : Nat;
    seller : ShopId;
    imageIds : [Text];
  };

  public type OrderItem = {
    product : ProductId;
    quantity : Nat;
    price : Nat;
  };

  public type Order = {
    id : Text;
    items : [OrderItem];
    total : Nat;
    deliveryType : DeliveryType.T;
    shippingAddress : Text;
    buyer : Principal;
    seller : Principal;
    status : OrderStatus.T;
  };

  public type SellerProfile = {
    shopName : Text;
    shopDescription : Text;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
  };

  // Storage state
  let products = Map.empty<ProductId, Product>();
  let orders = Map.empty<Text, Order>();
  let sellerProfiles = Map.empty<Principal, SellerProfile>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  module Product {
    public func compareByCategory(p1 : Product, p2 : Product) : Order.Order {
      Text.compare(p1.category, p2.category);
    };
  };

  var stripeConfig : ?Stripe.StripeConfiguration = null;

  // Stripe integration functions
  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set Stripe configuration");
    };
    stripeConfig := ?config;
  };

  func getStripeConfigOrTrap() : Stripe.StripeConfiguration {
    switch (stripeConfig) {
      case (null) { Runtime.trap("Stripe configuration not set") };
      case (?config) { config };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfigOrTrap(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: only users can checkout");
    };
    await Stripe.createCheckoutSession(getStripeConfigOrTrap(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // User Profile Functions (required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not Authorization.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Product Management
  public shared ({ caller }) func createProduct(product : Product) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create products");
    };
    // Ensure the seller field matches the caller
    if (product.seller != caller) {
      Runtime.trap("Unauthorized: Cannot create product for another seller");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update products");
    };
    // Verify ownership of existing product
    switch (products.get(product.id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existingProduct) {
        if (existingProduct.seller != caller) {
          Runtime.trap("Unauthorized: Can only update your own products");
        };
        // Ensure seller field is not changed
        if (product.seller != caller) {
          Runtime.trap("Unauthorized: Cannot change product seller");
        };
        products.add(product.id, product);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(productId : ProductId) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete products");
    };
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) {
        if (product.seller != caller) {
          Runtime.trap("Unauthorized: Can only delete your own products");
        };
        products.remove(productId);
      };
    };
  };

  public query func getAllProducts() : async [Product] {
    // Public access - anyone can browse products
    products.values().toArray();
  };

  public query func getProductsByCategory(category : Text) : async [Product] {
    // Public access - anyone can browse products by category
    let filtered = products.values().toArray().filter(
      func(product) { product.category == category }
    );
    filtered.sort(Product.compareByCategory);
  };

  public query func getProductsBySeller(sellerId : Principal) : async [Product] {
    // Public access - anyone can view products by seller
    let productList = List.empty<Product>();
    for ((_, product) in products.entries()) {
      if (product.seller == sellerId) {
        productList.add(product);
      };
    };
    productList.toArray();
  };

  public query func getProductById(productId : ProductId) : async ?Product {
    // Public access - anyone can view product details
    products.get(productId);
  };

  // Order Management
  public shared ({ caller }) func placeOrder(order : Order) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    // Ensure the buyer field matches the caller
    if (order.buyer != caller) {
      Runtime.trap("Unauthorized: Cannot place order for another buyer");
    };
    orders.add(order.id, order);
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, newStatus : OrderStatus.T) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Only the seller of the order can update its status
        if (order.seller != caller) {
          Runtime.trap("Unauthorized: Can only update status of your own orders");
        };
        orders.add(
          orderId,
          {
            order with
            status = newStatus;
          },
        );
      };
    };
  };

  public shared ({ caller }) func cancelOrder(orderId : Text) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel orders");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        if (order.buyer != caller) {
          Runtime.trap("Unauthorized: Can only cancel your own orders");
        };
        if (order.status != #pending) {
          Runtime.trap("Only pending orders can be cancelled");
        };
        orders.add(
          orderId,
          {
            order with
            status = #cancelled;
          },
        );
      };
    };
  };

  public query ({ caller }) func getOrder(orderId : Text) : async Order {
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        // Only buyer, seller, or admin can view order details
        if (order.buyer != caller and order.seller != caller and not Authorization.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public query ({ caller }) func getOrdersBySeller(sellerId : Principal) : async [Order] {
    // Only the seller themselves or admin can view their orders
    if (caller != sellerId and not Authorization.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };
    orders.values().toArray().filter(
      func(order) { order.seller == sellerId }
    );
  };

  public query ({ caller }) func getOrdersByBuyer(buyerId : Principal) : async [Order] {
    // Only the buyer themselves or admin can view their orders
    if (caller != buyerId and not Authorization.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };
    orders.values().toArray().filter(
      func(order) { order.buyer == buyerId }
    );
  };

  // Seller Profile Management
  public shared ({ caller }) func updateSellerProfile(profile : SellerProfile) : async () {
    if (not (Authorization.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update seller profiles");
    };
    sellerProfiles.add(caller, profile);
  };

  public query func getSellerProfile(seller : Principal) : async ?SellerProfile {
    // Public access - anyone can view seller profiles
    sellerProfiles.get(seller);
  };
};
