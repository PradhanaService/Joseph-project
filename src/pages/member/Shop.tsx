import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { ArrowLeft, Minus, Package, Plus, Search, Send, ShoppingCart, Star, Tag, Trash2, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { db } from "../../firebase/config";
import { useAuthStore } from "../../store/authStore";

type ProductPost = {
  id: string;
  userId?: string;
  userName?: string;
  content?: string;
  type?: string;
  imageUrl?: string;
  productImage?: string;
  productId?: string;
  productName?: string;
  productPrice?: string | number;
  productCategory?: string;
};

type CartItem = ProductPost & {
  quantity: number;
};

const formatPrice = (value?: string | number) => {
  if (typeof value === "number") {
    return `Rs ${value.toLocaleString("en-IN")}`;
  }

  if (!value) {
    return "Price on request";
  }

  const trimmed = String(value).trim();
  return /^rs/i.test(trimmed) ? trimmed : `Rs ${trimmed}`;
};

const productImage = (product: ProductPost) => product.productImage || product.imageUrl || "";

const parsePrice = (value?: string | number) => {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const numeric = String(value).replace(/[^\d.]/g, "");
  return Number(numeric) || 0;
};

export default function Shop() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [productPosts, setProductPosts] = useState<ProductPost[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  useEffect(() => {
    const productQuery = query(collection(db, "posts"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(productQuery, (snapshot) => {
      const products = snapshot.docs
        .map((docSnapshot) => ({ id: docSnapshot.id, ...docSnapshot.data() } as ProductPost))
        .filter((post) => post.type === "product");

      setProductPosts(products);
    });

    return () => unsubscribe();
  }, []);

  const categories = useMemo(() => {
    const dynamicCategories = Array.from(
      new Set(
        productPosts
          .map((product) => product.productCategory?.trim())
          .filter((category): category is string => Boolean(category)),
      ),
    );

    return ["All", ...dynamicCategories];
  }, [productPosts]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return productPosts.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.productCategory === selectedCategory;

      const haystack = [
        product.productName,
        product.userName,
        product.content,
        product.productCategory,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = normalizedQuery.length === 0 || haystack.includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [productPosts, searchQuery, selectedCategory]);

  const featuredProduct = filteredProducts[0];
  const otherProducts = featuredProduct ? filteredProducts.slice(1) : [];
  const vendorCount = new Set(
    productPosts.map((product) => product.userId || product.userName || product.id),
  ).size;
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + parsePrice(item.productPrice) * item.quantity,
    0,
  );

  const addToCart = (product: ProductPost) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [{ ...product, quantity: 1 }, ...currentItems];
    });
    toast.success("Added to cart");
  };

  const updateCartQuantity = (productId: string, nextQuantity: number) => {
    setCartItems((currentItems) =>
      nextQuantity <= 0
        ? currentItems.filter((item) => item.id !== productId)
        : currentItems.map((item) =>
            item.id === productId ? { ...item, quantity: nextQuantity } : item,
          ),
    );
  };

  const sendCartToVendors = async () => {
    if (!user?.uid) {
      toast.error("Please login to send cart confirmation");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Add products to cart first");
      return;
    }

    setIsSubmittingOrder(true);

    try {
      const groupedByVendor = cartItems.reduce<Record<string, CartItem[]>>((groups, item) => {
        const vendorKey = item.userId || item.userName || "vendor";
        groups[vendorKey] = [...(groups[vendorKey] || []), item];
        return groups;
      }, {});

      await Promise.all(
        Object.entries(groupedByVendor).map(async ([vendorKey, items]) => {
          const vendorName = items[0]?.userName || "Vendor";
          const total = items.reduce(
            (sum, item) => sum + parsePrice(item.productPrice) * item.quantity,
            0,
          );

          await addDoc(collection(db, "orders"), {
            buyer: user.displayName || user.email || "Member",
            buyerId: user.uid,
            amount: total > 0 ? formatPrice(total) : "Confirm with member",
            product: items.map((item) => `${item.productName || "Product"} x${item.quantity}`).join(", "),
            products: items.map((item) => ({
              productId: item.productId || item.id,
              postId: item.id,
              name: item.productName || "Product",
              price: item.productPrice || "",
              quantity: item.quantity,
              category: item.productCategory || "General",
            })),
            vendorId: vendorKey,
            vendorName,
            status: "pending",
            source: "member-cart",
            timestamp: serverTimestamp(),
          });
        }),
      );

      toast.success("Cart sent to vendor for confirmation");
      setCartItems([]);
      setIsCartOpen(false);
    } catch (error) {
      console.error("Cart confirmation failed:", error);
      toast.error("Failed to send cart confirmation");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-56 font-body text-slate-900">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-blue-200/40 blur-[90px]" />
        <div className="absolute top-52 -left-24 h-64 w-64 rounded-full bg-cyan-200/30 blur-[90px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-6 sm:px-5">
        <header className="relative rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 pr-20 sm:pr-28">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/member/community")}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-blue-600">
                    Vendor Marketplace
                  </p>
                  <h1 className="font-heading text-3xl leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    Product Portal
                  </h1>
                </div>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Browse all vendor products in one place without cluttering the community feed.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="absolute right-4 top-4 inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-3 text-white shadow-lg shadow-blue-600/25 ring-1 ring-blue-500/20 transition-colors hover:bg-blue-700 sm:right-5 sm:top-5 sm:px-4"
              aria-label={`${cartCount} products in cart`}
              title={`${cartCount} products in cart`}
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="hidden text-xs font-bold uppercase tracking-[0.12em] sm:inline">Cart</span>
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {cartCount}
              </span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-2xl bg-slate-950 px-3 py-3 text-white sm:px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">Live</p>
              <p className="mt-1 text-2xl font-semibold">{productPosts.length}</p>
              <p className="text-xs text-slate-300">Listings</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 sm:px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Shown</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{filteredProducts.length}</p>
              <p className="text-xs text-slate-500">Matches</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 sm:px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Vendors</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{vendorCount}</p>
              <p className="text-xs text-slate-500">Active</p>
            </div>
          </div>
        </header>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-500">
              Find Products
            </p>
            <p className="text-xs text-slate-500">{filteredProducts.length} results</p>
          </div>

          <div className="flex h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products, brands, or categories"
              className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            {searchQuery.trim().length > 0 && (
              <button
                onClick={() => setSearchQuery("")}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600 transition-colors hover:bg-slate-300"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 rounded-xl px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] transition-all ${
                  selectedCategory === category
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:text-blue-600"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {filteredProducts.length === 0 && (
          <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Package className="h-8 w-8" />
            </div>
            <h3 className="font-heading text-2xl tracking-tight text-slate-950">No matching products</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try a different search or category. Listings will appear here when vendors publish.
            </p>
          </div>
        )}

        {featuredProduct && (
          <section className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-slate-950 px-5 py-3 text-white">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-200">
                  Featured Listing
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  4.8
                </span>
              </div>
            </div>

            <div className="grid gap-0 md:grid-cols-[12rem_1fr]">
              {productImage(featuredProduct) && (
                <div className="aspect-[4/3] bg-slate-100 md:aspect-auto">
                  <img
                    src={productImage(featuredProduct)}
                    alt={featuredProduct.productName || "Featured product"}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}

              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-700">
                    {featuredProduct.productCategory || "General"}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
                    {featuredProduct.userName || "Vendor"}
                  </span>
                </div>

                <h2 className="mt-3 font-heading text-3xl tracking-tight text-slate-950">
                  {featuredProduct.productName || "Untitled product"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {featuredProduct.content || "Fresh vendor listing available in the marketplace."}
                </p>

                <div className="mt-5 flex items-end justify-between gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Listed price</p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                      {formatPrice(featuredProduct.productPrice)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <button
                      onClick={() => addToCart(featuredProduct)}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-slate-900/10 transition-colors hover:bg-slate-800"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add
                    </button>
                    <button
                      onClick={() => navigate("/member/community")}
                      className="inline-flex h-11 items-center justify-center rounded-2xl bg-blue-600 px-5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-700"
                    >
                      View Feed
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {otherProducts.length > 0 && (
          <section className="mt-4 grid gap-4 xl:grid-cols-2">
            {otherProducts.map((product) => (
              <article
                key={product.id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-700">
                          {product.productCategory || "General"}
                        </span>
                        <span className="break-words text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">
                          {product.userName || "Vendor"}
                        </span>
                      </div>
                      <h3 className="mt-2 font-heading text-2xl leading-tight tracking-tight text-slate-950">
                        {product.productName || "Untitled product"}
                      </h3>
                    </div>
                    <div className="rounded-xl bg-amber-50 px-3 py-2">
                      <p className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        4.8
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-500">
                    {product.content || "Vendor listing available in the marketplace."}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-4 border-t border-slate-100 pt-4">
                    <div>
                      <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                        <Tag className="h-3.5 w-3.5" />
                        Listed price
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-slate-950">
                        {formatPrice(product.productPrice)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        onClick={() => addToCart(product)}
                        className="inline-flex h-11 min-w-28 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-slate-900/10 transition-colors hover:bg-slate-800"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        Add
                      </button>
                      <button
                        onClick={() => navigate("/member/community")}
                        className="hidden h-11 min-w-28 items-center justify-center rounded-2xl bg-blue-600 px-4 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-blue-700 sm:inline-flex"
                      >
                        View Feed
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>

      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/45 p-4 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-blue-600">
                  Vendor Confirmation
                </p>
                <h2 className="font-heading text-3xl tracking-tight text-slate-950">Cart</h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-5">
              {cartItems.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-200 p-8 text-center">
                  <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                  <p className="font-heading text-xl tracking-tight text-slate-900">Your cart is empty</p>
                  <p className="mt-1 text-sm text-slate-500">Add products before sending confirmation.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
                            {item.userName || "Vendor"}
                          </p>
                          <h3 className="mt-1 font-heading text-xl tracking-tight text-slate-950">
                            {item.productName || "Product"}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">{formatPrice(item.productPrice)}</p>
                        </div>
                        <button
                          onClick={() => updateCartQuantity(item.id, 0)}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 transition-colors hover:bg-red-100"
                          aria-label="Remove product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center overflow-hidden rounded-2xl border border-slate-200">
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="inline-flex h-10 w-10 items-center justify-center bg-slate-50 text-slate-600 hover:bg-slate-100"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="inline-flex h-10 min-w-12 items-center justify-center px-4 text-sm font-bold text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="inline-flex h-10 w-10 items-center justify-center bg-slate-50 text-slate-600 hover:bg-slate-100"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-sm font-bold text-slate-950">
                          {formatPrice(parsePrice(item.productPrice) * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-500">Estimated total</p>
                <p className="text-2xl font-semibold text-slate-950">
                  {cartTotal > 0 ? formatPrice(cartTotal) : "Confirm with vendor"}
                </p>
              </div>
              <button
                onClick={sendCartToVendors}
                disabled={cartItems.length === 0 || isSubmittingOrder}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-lg shadow-blue-600/20 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
              >
                <Send className="h-4 w-4" />
                {isSubmittingOrder ? "Sending..." : "Send to Vendor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
