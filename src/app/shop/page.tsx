
// "use client";

// import { useState } from "react";
// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { apiGetProducts, apiAddToCart } from "@/lib/userApi";
// import { formatCurrency } from "@/lib/utils";
// import { getToken } from "@/lib/endpointRoute";
// import Navbar from "@/components/landing/Navbar";
// import Footer from "@/components/landing/Footer";
// import ToolAuthModal from "@/components/ToolAuthModal";
// import {
//   ShoppingCart,
//   Search,
//   Package,
//   HelpCircle,
//   ChevronDown,
//   ChevronUp,
//   X,
// } from "lucide-react";
// import LoadingSkeleton from "../dashboard/components/Loading";
// import toast from "react-hot-toast";
// import Image from "next/image";

// const COLORS = {
//   bg: "#F8F5F0",
//   primaryText: "#1F1F1F",
//   secondaryText: "#7A7A7A",
//   accent: "#C59A46",
// };

// interface QA {
//   question: string;
//   answer: string;
// }

// interface Variant {
//   _id: string;
//   colourName: string;
//   colourCode: string;
//   image?: {
//     url: string;
//     publicId?: string;
//   };
// }

// interface Product {
//   _id: string;
//   productName: string;
//   productCategory: string | string[];
//   productDescription: string;
//   price: number;
//   discountEnabled?: boolean;
//   discountPercentage?: number;
//   discountedPrice?: number | null;
//   coverageInformation: string;
//   productFeatures: string[];
//   status: string;
//   stockAvailability?: "available" | "out_of_stock";
//   fulfilmentType?: "ready_stock" | "made_to_order";
//   questions?: QA[];
//   productImages?: string[];
//   variants: Variant[];
// }

// interface PendingCartItem {
//   productId: string;
//   quantity: number;
//   selectedColour: string;
// }

// /*
// |--------------------------------------------------------------------------
// | PRODUCT CATEGORY HELPERS
// |--------------------------------------------------------------------------
// | Supports both old products with a single category and new products
// | with multiple categories.
// */

// const normalizeCategories = (
//   value?: string | string[] | null
// ): string[] => {
//   if (Array.isArray(value)) {
//     return value.filter(
//       (category): category is string =>
//         typeof category === "string" && category.trim().length > 0
//     );
//   }

//   return typeof value === "string" && value.trim()
//     ? [value.trim()]
//     : [];
// };

// const getStockLabel = (product: Product) =>
//   product.stockAvailability === "out_of_stock"
//     ? "Out of Stock"
//     : "Available";

// const getFulfilmentLabel = (product: Product) =>
//   product.fulfilmentType === "made_to_order"
//     ? "Made to Order"
//     : "Ready Stock";

// const isProductOutOfStock = (product: Product) =>
//   product.stockAvailability === "out_of_stock";

// // Always keep the original product price unchanged.
// // Use the backend-calculated discountedPrice when available.
// const getEffectiveProductPrice = (product: Product): number => {
//   if (
//     product.discountEnabled &&
//     Number(product.discountPercentage) > 0 &&
//     Number(product.discountPercentage) <= 100
//   ) {
//     const backendDiscountedPrice = Number(product.discountedPrice);

//     if (
//       product.discountedPrice !== null &&
//       product.discountedPrice !== undefined &&
//       Number.isFinite(backendDiscountedPrice) &&
//       backendDiscountedPrice >= 0
//     ) {
//       return backendDiscountedPrice;
//     }

//     return Number(
//       (
//         Number(product.price) *
//         (1 - Number(product.discountPercentage) / 100)
//       ).toFixed(2)
//     );
//   }

//   return Number(product.price);
// };

// const hasActiveDiscount = (product: Product): boolean =>
//   Boolean(
//     product.discountEnabled &&
//       Number(product.discountPercentage) > 0 &&
//       Number(product.discountPercentage) <= 100
//   );

// export default function ShopPage() {
//   const [cat, setCat] = useState("All");
//   const [search, setSearch] = useState("");

//   // Track added items: productId -> selectedVariantId
//   const [addedItems, setAddedItems] = useState<Record<string, string>>({});

//   // Lightbox
//   const [selectedImage, setSelectedImage] = useState<string | null>(null);

//   // Colour picker modal
//   const [colourPickerProduct, setColourPickerProduct] =
//     useState<Product | null>(null);
//   const [pickerSelectedVariant, setPickerSelectedVariant] = useState("");

//   // Quantity
//   const [quantity, setQuantity] = useState<number>(1);

//   // Info modal
//   const [activeInfoProduct, setActiveInfoProduct] =
//     useState<Product | null>(null);
//   const [openAccordionIndex, setOpenAccordionIndex] =
//     useState<number | null>(null);

//   // Colour picker per card: productId -> selectedVariantId
//   const [selectedVariants, setSelectedVariants] = useState<
//     Record<string, string>
//   >({});

//   // Authentication popup
//   const [showAuthModal, setShowAuthModal] = useState(false);

//   // Preserve the selected product, colour and quantity during authentication
//   const [pendingCartItem, setPendingCartItem] =
//     useState<PendingCartItem | null>(null);

//   const { data, isLoading } = useQuery<Product[]>({
//     queryKey: ["shop-products"],
//     queryFn: async () => {
//       try {
//         const res = await apiGetProducts();
//         return res?.products ?? res?.data ?? [];
//       } catch {
//         return [];
//       }
//     },
//   });

//   /*
//   |--------------------------------------------------------------------------
//   | MULTIPLE CATEGORY FILTERING
//   |--------------------------------------------------------------------------
//   */

//   const category = data
//     ? Array.from(
//         new Set(
//           data.flatMap((product) =>
//             normalizeCategories(product.productCategory)
//           )
//         )
//       )
//     : [];

//   const CATS = ["All", ...category];

//   const list = (data || []).filter((p) => p.status === "active");

//   const filtered = list
//     .filter(
//       (p) =>
//         cat === "All" ||
//         normalizeCategories(p.productCategory).includes(cat)
//     )
//     .filter(
//       (p) =>
//         !search ||
//         p.productName.toLowerCase().includes(search.toLowerCase())
//     );

//   const qc = useQueryClient();

//   // Close colour picker
//   const closeColourPicker = () => {
//     setColourPickerProduct(null);
//     setPickerSelectedVariant("");
//     setQuantity(1);
//   };

//   // Open colour picker
//   const openColourPicker = (product: Product) => {
//     if (isProductOutOfStock(product)) {
//       toast.error("This product is currently out of stock.");
//       return;
//     }

//     setColourPickerProduct(product);

//     const defaultVariant =
//       selectedVariants[product._id] ?? product.variants?.[0]?._id ?? "";

//     setPickerSelectedVariant(defaultVariant);
//     setQuantity(1);
//   };

//   const mutation = useMutation({
//     mutationFn: async ({
//       productId,
//       quantity,
//       selectedColour,
//     }: {
//       productId: string;
//       quantity: number;
//       selectedColour: string;
//     }) => {
//       const res = await apiAddToCart({
//         productId,
//         quantity,
//         selectedColour,
//       });

//       return { res, productId, selectedColour };
//     },

//     onSuccess: async (result) => {
//       await qc.invalidateQueries({ queryKey: ["cart-product"] });

//       toast.success("Colour added to cart!");

//       setAddedItems((prev) => ({
//         ...prev,
//         [result.productId]: result.selectedColour,
//       }));

//       closeColourPicker();
//     },

//     onError: (err: Error) => {
//       console.error("Add product to cart error:", err);
//       toast.error(err.message || "Failed to add to cart");
//     },
//   });

//   // Called after successful login or signup
//   const handleAuthenticated = () => {
//     setShowAuthModal(false);

//     if (pendingCartItem) {
//       mutation.mutate(pendingCartItem);
//       setPendingCartItem(null);
//     }
//   };

//   // Add selected colour and quantity to cart
//   const handleAddToCart = () => {
//     if (!colourPickerProduct) return;

//     if (isProductOutOfStock(colourPickerProduct)) {
//       toast.error("This product is currently out of stock.");
//       closeColourPicker();
//       return;
//     }

//     if (!pickerSelectedVariant) {
//       toast.error("Please select a colour");
//       return;
//     }

//     if (addedItems[colourPickerProduct._id] === pickerSelectedVariant) {
//       toast.error("Already in cart!");
//       return;
//     }

//     const cartItem: PendingCartItem = {
//       productId: colourPickerProduct._id,
//       quantity: Math.max(1, quantity),
//       selectedColour: pickerSelectedVariant,
//     };

//     setSelectedVariants((prev) => ({
//       ...prev,
//       [colourPickerProduct._id]: pickerSelectedVariant,
//     }));

//     const token = getToken();

//     if (!token) {
//       setPendingCartItem(cartItem);
//       setShowAuthModal(true);
//       return;
//     }

//     mutation.mutate(cartItem);
//   };

//   if (isLoading) return <LoadingSkeleton />;

//   return (
//     <main className="min-h-screen" style={{ backgroundColor: COLORS.bg }}>
//       {/* Discount badge animation */}
//       <style jsx global>{`
//         @keyframes paintdomain-discount-pulse {
//           0%, 100% {
//             opacity: 1;
//           }
//           50% {
//             opacity: 0.35;
//           }
//         }

//         .paintdomain-discount-badge {
//           animation: paintdomain-discount-pulse 1.8s ease-in-out infinite;
//         }

//         @media (prefers-reduced-motion: reduce) {
//           .paintdomain-discount-badge {
//             animation: none;
//           }
//         }
//       `}</style>

//       <Navbar />

//       {/* Hero */}
//       <section
//         className="pt-32 pb-10 px-4 sm:px-6 lg:px-8 border-b"
//         style={{ borderColor: "rgba(197,154,70,0.18)" }}
//       >
//         <div className="max-w-7xl mx-auto">
//           <p
//             className="text-xs font-semibold tracking-[0.2em] uppercase mb-2"
//             style={{ color: COLORS.accent }}
//           >
//             Paint Shop
//           </p>

//           <h1
//             className="font-display text-4xl font-bold leading-tight"
//             style={{ color: COLORS.primaryText }}
//           >
//             Browse Our Collection
//           </h1>

//           <p className="mt-2 text-sm" style={{ color: COLORS.secondaryText }}>
//             {list.length} premium paints available
//           </p>
//         </div>
//       </section>

//       {/* Filters */}
//       <div
//         className="sticky top-[60px] z-20 backdrop-blur-md border-b py-4 px-4 sm:px-6 lg:px-8"
//         style={{
//           backgroundColor: "rgba(248,245,240,0.92)",
//           borderColor: "rgba(197,154,70,0.18)",
//         }}
//       >
//         <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-3 items-start sm:items-center">
//           <div
//             className="flex items-center gap-2 bg-white border rounded-lg px-3.5 py-2.5 w-full sm:w-64 shadow-sm"
//             style={{ borderColor: "rgba(197,154,70,0.25)" }}
//           >
//             <Search
//               size={14}
//               style={{ color: COLORS.secondaryText }}
//               className="flex-shrink-0"
//             />

//             <input
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               placeholder="Search paints..."
//               className="bg-transparent text-sm placeholder:text-gray-400 outline-none flex-1 min-w-0"
//               style={{ color: COLORS.primaryText }}
//             />
//           </div>

//           <div className="flex flex-wrap gap-1.5">
//             {CATS.map((c) => (
//               <button
//                 key={c}
//                 onClick={() => setCat(c)}
//                 className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-sm"
//                 style={{
//                   backgroundColor: cat === c ? COLORS.accent : "#FFFFFF",
//                   color: cat === c ? "#FFFFFF" : COLORS.secondaryText,
//                   border:
//                     cat === c
//                       ? `1px solid ${COLORS.accent}`
//                       : "1px solid rgba(197,154,70,0.2)",
//                 }}
//               >
//                 {c}
//               </button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Product Grid */}
//       <section className="py-12 px-4 sm:px-6 lg:px-8">
//         <div className="max-w-7xl mx-auto">
//           {filtered.length === 0 ? (
//             <div className="py-20 text-center">
//               <Package
//                 size={44}
//                 className="mx-auto mb-3 opacity-40"
//                 style={{ color: COLORS.secondaryText }}
//               />

//               <p className="text-sm" style={{ color: COLORS.secondaryText }}>
//                 No products found
//               </p>
//             </div>
//           ) : (
//             <>
//               <p
//                 className="text-xs mb-6 uppercase tracking-wider font-semibold"
//                 style={{ color: COLORS.secondaryText }}
//               >
//                 {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
//               </p>

//               {/* Two columns on mobile */}
//               <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
//                 {filtered.map((p) => {
//                   const activeVariantId =
//                     selectedVariants[p._id] ?? p.variants?.[0]?._id ?? "";

//                   const activeVariant = p.variants?.find(
//                     (v) => v._id === activeVariantId
//                   );

//                   const isAdded = addedItems[p._id] === activeVariantId;

//                   const isAdding =
//                     mutation.isPending &&
//                     mutation.variables?.productId === p._id;

//                   const bucketImage = p.productImages?.[0];

//                   const outOfStock = isProductOutOfStock(p);

//                   return (
//                     <div
//                       key={p._id}
//                       className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 group flex flex-col ${
//                         outOfStock
//                           ? "opacity-80"
//                           : "hover:-translate-y-1 hover:shadow-md"
//                       }`}
//                       style={{ borderColor: "rgba(197,154,70,0.2)" }}
//                     >
//                       {/* Bucket image */}
//                       <div className="h-32 sm:h-40 relative flex items-center justify-center overflow-hidden bg-gray-50">
//                         {bucketImage ? (
//                           <Image
//                             src={bucketImage}
//                             alt={p.productName}
//                             width={400}
//                             height={400}
//                             onClick={() => setSelectedImage(bucketImage)}
//                             className={`h-[85%] w-auto object-contain drop-shadow-md cursor-pointer transition-transform duration-200 z-10 relative ${
//                               outOfStock ? "grayscale" : "hover:scale-105"
//                             }`}
//                             onError={(e) => {
//                               (e.target as HTMLElement).style.display = "none";
//                             }}
//                           />
//                         ) : (
//                           <Package
//                             size={36}
//                             className="opacity-20"
//                             style={{ color: COLORS.secondaryText }}
//                           />
//                         )}

//                         <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

//                         {/* Animated orange discount badge */}
//                         {hasActiveDiscount(p) && (
//                           <span
//                             className="paintdomain-discount-badge absolute top-2 left-2 bg-orange-500 text-white text-[10px] sm:text-xs font-extrabold tracking-wide px-3 py-1.5 rounded-md shadow-lg z-30"
//                             style={{
//                               boxShadow: "0 3px 12px rgba(249,115,22,0.4)",
//                             }}
//                           >
//                             {Number(p.discountPercentage)}% OFF
//                           </span>
//                         )}

//                         <span className="absolute top-2 right-2 bg-black/50 text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm z-20 max-w-[75%] truncate">
//                           {normalizeCategories(p.productCategory).join(", ") ||
//                             "Uncategorised"}
//                         </span>

//                         {outOfStock && (
//                           <span className="absolute bottom-2 left-2 bg-red-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full z-20">
//                             OUT OF STOCK
//                           </span>
//                         )}
//                       </div>

//                       {/* Product Content */}
//                       <div className="p-3 sm:p-5 flex flex-col flex-1">
//                         <div>
//                           <h3
//                             className="font-bold text-sm sm:text-lg leading-tight"
//                             style={{ color: COLORS.primaryText }}
//                           >
//                             {p.productName}
//                           </h3>

//                           <p
//                             className="text-xs sm:text-sm mt-2 line-clamp-3"
//                             style={{ color: COLORS.secondaryText }}
//                           >
//                             {p.productDescription}
//                           </p>
//                         </div>

//                         {/* Price */}
//                         <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
//                           {hasActiveDiscount(p) ? (
//                             <>
//                               <span
//                                 className="text-lg sm:text-2xl font-bold"
//                                 style={{ color: COLORS.accent }}
//                               >
//                                 {formatCurrency(getEffectiveProductPrice(p))}
//                               </span>

//                               <span className="text-xs sm:text-sm line-through text-gray-400">
//                                 {formatCurrency(p.price)}
//                               </span>
//                             </>
//                           ) : (
//                             <span
//                               className="text-lg sm:text-2xl font-bold"
//                               style={{ color: COLORS.accent }}
//                             >
//                               {formatCurrency(p.price)}
//                             </span>
//                           )}
//                         </div>

//                         {/* Stock and fulfilment information */}
//                         <div className="mt-3 space-y-1.5">
//                           <div className="flex items-center gap-1.5">
//                             <span
//                               className={`w-2 h-2 rounded-full flex-shrink-0 ${
//                                 outOfStock ? "bg-red-500" : "bg-green-500"
//                               }`}
//                             />

//                             <span
//                               className={`text-[10px] sm:text-xs font-semibold ${
//                                 outOfStock ? "text-red-600" : "text-green-700"
//                               }`}
//                             >
//                               {getStockLabel(p)}
//                             </span>
//                           </div>

//                           <div className="flex items-center gap-1.5">
//                             <Package
//                               size={12}
//                               className="flex-shrink-0"
//                               style={{ color: COLORS.secondaryText }}
//                             />

//                             <span
//                               className="text-[10px] sm:text-xs"
//                               style={{ color: COLORS.secondaryText }}
//                             >
//                               {getFulfilmentLabel(p)}
//                             </span>
//                           </div>
//                         </div>

//                         {/* Features */}
//                         {p.productFeatures?.length > 0 && (
//                           <div className="flex flex-wrap gap-1.5 mt-3 sm:mt-4">
//                             {p.productFeatures.slice(0, 3).map((feature) => (
//                               <span
//                                 key={feature}
//                                 className="px-2 py-1 rounded-full text-[9px] sm:text-xs font-medium"
//                                 style={{
//                                   background: "rgba(197,154,70,.08)",
//                                   color: COLORS.accent,
//                                   border: "1px solid rgba(197,154,70,.25)",
//                                 }}
//                               >
//                                 {feature}
//                               </span>
//                             ))}
//                           </div>
//                         )}

//                         {/* Actions */}
//                         <div className="mt-auto flex flex-col gap-2 sm:gap-3 pt-4 sm:pt-5">
//                           <button
//                             type="button"
//                             onClick={() => openColourPicker(p)}
//                             disabled={outOfStock || isAdding}
//                             className={`w-full rounded-xl py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold transition-all duration-200 ${
//                               outOfStock
//                                 ? "bg-gray-300 text-gray-500 cursor-not-allowed"
//                                 : "hover:scale-[1.02]"
//                             }`}
//                             style={
//                               outOfStock
//                                 ? undefined
//                                 : {
//                                     background: COLORS.accent,
//                                     color: "#fff",
//                                   }
//                             }
//                           >
//                             {outOfStock
//                               ? "Out of Stock"
//                               : isAdding
//                                 ? "Adding..."
//                                 : "ADD TO CART"}
//                           </button>

//                           {((p.questions?.length ?? 0) > 0 ||
//                             p.coverageInformation) && (
//                             <button
//                               type="button"
//                               onClick={() => {
//                                 setActiveInfoProduct(p);
//                                 setOpenAccordionIndex(null);
//                               }}
//                               className="flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] sm:text-xs font-semibold bg-white border transition-all hover:bg-amber-50/40"
//                               style={{
//                                 borderColor: "rgba(197,154,70,0.3)",
//                                 color: COLORS.primaryText,
//                               }}
//                             >
//                               <HelpCircle
//                                 size={13}
//                                 style={{ color: COLORS.accent }}
//                               />
//                               See Info &amp; FAQs
//                             </button>
//                           )}
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </>
//           )}
//         </div>
//       </section>

//       {/* Lightbox */}
//       {selectedImage && (
//         <div
//           onClick={() => setSelectedImage(null)}
//           className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 cursor-zoom-out"
//         >
//           <div
//             onClick={(e) => e.stopPropagation()}
//             className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center p-2"
//           >
//             <button
//               onClick={() => setSelectedImage(null)}
//               className="absolute top-4 right-4 z-10 bg-white border text-gray-800 p-2.5 rounded-full hover:bg-gray-100 transition-colors shadow-lg"
//               style={{ borderColor: "rgba(197,154,70,0.3)" }}
//             >
//               <X size={20} />
//             </button>

//             <Image
//               src={selectedImage}
//               alt="Expanded"
//               width={1600}
//               height={1600}
//               className="max-w-full max-h-full object-contain rounded-xl shadow-2xl bg-white p-2"
//             />
//           </div>
//         </div>
//       )}

//       {/* Info & Q&A Modal */}
//       {activeInfoProduct && (
//         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//           <div
//             className="bg-white border rounded-2xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl max-h-[85vh]"
//             style={{ borderColor: "rgba(197,154,70,0.3)" }}
//           >
//             <div
//               className="p-5 border-b flex justify-between items-center"
//               style={{
//                 backgroundColor: COLORS.bg,
//                 borderColor: "rgba(197,154,70,0.2)",
//               }}
//             >
//               <div>
//                 <span
//                   className="text-[10px] font-bold tracking-widest uppercase block mb-0.5"
//                   style={{ color: COLORS.accent }}
//                 >
//                   Product Info &amp; FAQ
//                 </span>

//                 <h2
//                   className="font-bold text-lg leading-tight"
//                   style={{ color: COLORS.primaryText }}
//                 >
//                   {activeInfoProduct.productName}
//                 </h2>
//               </div>

//               <button
//                 onClick={() => setActiveInfoProduct(null)}
//                 className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
//                 style={{ color: COLORS.secondaryText }}
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="p-6 overflow-y-auto space-y-5">
              
// {/* Details grid */}
// <div
//   className="grid grid-cols-2 gap-3 text-xs border p-3.5 rounded-xl"
//   style={{
//     backgroundColor: COLORS.bg,
//     borderColor: "rgba(197,154,70,0.2)",
//   }}
// >
//   <div>
//     <p
//       className="mb-0.5 font-medium"
//       style={{ color: COLORS.secondaryText }}
//     >
//       Categories
//     </p>
//     <p
//       className="font-semibold"
//       style={{ color: COLORS.primaryText }}
//     >
//       {normalizeCategories(
//         activeInfoProduct.productCategory
//       ).join(", ") || "Uncategorised"}
//     </p>
//   </div>

//   <div>
//     <p
//       className="mb-0.5 font-medium"
//       style={{ color: COLORS.secondaryText }}
//     >
//       Coverage
//     </p>
//     <p
//       className="font-semibold"
//       style={{ color: COLORS.primaryText }}
//     >
//       {activeInfoProduct.coverageInformation || "N/A"}
//     </p>
//   </div>

//   <div>
//     <p
//       className="mb-0.5 font-medium"
//       style={{ color: COLORS.secondaryText }}
//     >
//       Stock Availability
//     </p>
//     <p
//       className={`font-semibold ${
//         isProductOutOfStock(activeInfoProduct)
//           ? "text-red-600"
//           : "text-green-700"
//       }`}
//     >
//       {getStockLabel(activeInfoProduct)}
//     </p>
//   </div>

//   <div>
//     <p
//       className="mb-0.5 font-medium"
//       style={{ color: COLORS.secondaryText }}
//     >
//       Fulfilment Type
//     </p>
//     <p
//       className="font-semibold"
//       style={{ color: COLORS.primaryText }}
//     >
//       {getFulfilmentLabel(activeInfoProduct)}
//     </p>
//   </div>
// </div>


//               {/* FAQ accordion */}
//               {activeInfoProduct.questions &&
//                 activeInfoProduct.questions.length > 0 && (
//                   <div>
//                     <h4
//                       className="text-xs font-semibold uppercase tracking-wider mb-3"
//                       style={{ color: COLORS.primaryText }}
//                     >
//                       Frequently Asked Questions
//                     </h4>

//                     <div className="space-y-2">
//                       {activeInfoProduct.questions.map((item, index) => {
//                         const isOpen = openAccordionIndex === index;

//                         return (
//                           <div
//                             key={index}
//                             className="border rounded-xl overflow-hidden bg-white"
//                             style={{ borderColor: "rgba(197,154,70,0.2)" }}
//                           >
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 setOpenAccordionIndex(
//                                   isOpen ? null : index
//                                 )
//                               }
//                               className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-amber-50/30 transition-colors"
//                             >
//                               <span
//                                 className="text-xs font-semibold leading-relaxed"
//                                 style={{
//                                   color: isOpen
//                                     ? COLORS.accent
//                                     : COLORS.primaryText,
//                                 }}
//                               >
//                                 {item.question}
//                               </span>

//                               {isOpen ? (
//                                 <ChevronUp
//                                   size={14}
//                                   style={{ color: COLORS.accent }}
//                                   className="flex-shrink-0"
//                                 />
//                               ) : (
//                                 <ChevronDown
//                                   size={14}
//                                   style={{ color: COLORS.secondaryText }}
//                                   className="flex-shrink-0"
//                                 />
//                               )}
//                             </button>

//                             {isOpen && (
//                               <div
//                                 className="px-4 pb-4 pt-1 border-t text-xs leading-relaxed"
//                                 style={{
//                                   backgroundColor: COLORS.bg,
//                                   borderColor: "rgba(197,154,70,0.15)",
//                                   color: COLORS.secondaryText,
//                                 }}
//                               >
//                                 {item.answer}
//                               </div>
//                             )}
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 )}
//             </div>

//             <div
//               className="p-4 border-t flex justify-end"
//               style={{
//                 backgroundColor: COLORS.bg,
//                 borderColor: "rgba(197,154,70,0.2)",
//               }}
//             >
//               <button
//                 type="button"
//                 onClick={() => setActiveInfoProduct(null)}
//                 className="px-4 py-2 text-white font-semibold rounded-lg text-xs hover:opacity-90 transition-opacity shadow-sm"
//                 style={{ backgroundColor: COLORS.accent }}
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Colour Picker Modal */}
//       {colourPickerProduct && (
//         <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
//           <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
//             {/* Header */}
//             <div
//               className="flex items-center justify-between p-6 border-b"
//               style={{ borderColor: "rgba(197,154,70,.2)" }}
//             >
//               <div>
//                 <p
//                   className="uppercase text-xs tracking-[.3em]"
//                   style={{ color: COLORS.accent }}
//                 >
//                   Choose Colour
//                 </p>

//                 <h2
//                   className="font-bold text-2xl mt-2"
//                   style={{ color: COLORS.primaryText }}
//                 >
//                   {colourPickerProduct.productName}
//                 </h2>

//                 <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
//                   {hasActiveDiscount(colourPickerProduct) ? (
//                     <>
//                       <span
//                         className="text-lg font-bold"
//                         style={{ color: COLORS.accent }}
//                       >
//                         {formatCurrency(
//                           getEffectiveProductPrice(colourPickerProduct)
//                         )}
//                       </span>

//                       <span className="text-sm line-through text-gray-400">
//                         {formatCurrency(colourPickerProduct.price)}
//                       </span>
//                     </>
//                   ) : (
//                     <span
//                       className="text-lg font-bold"
//                       style={{ color: COLORS.accent }}
//                     >
//                       {formatCurrency(colourPickerProduct.price)}
//                     </span>
//                   )}
//                 </div>

//                 {colourPickerProduct.productFeatures?.length > 0 && (
//                   <div className="flex flex-wrap gap-2 mt-4">
//                     {colourPickerProduct.productFeatures.map((feature) => (
//                       <span
//                         key={feature}
//                         className="px-3 py-1 rounded-full text-xs font-medium"
//                         style={{
//                           background: "rgba(197,154,70,.08)",
//                           color: COLORS.accent,
//                           border: "1px solid rgba(197,154,70,.25)",
//                         }}
//                       >
//                         {feature}
//                       </span>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               <button
//                 onClick={closeColourPicker}
//                 className="p-3 rounded-xl hover:bg-gray-100"
//               >
//                 <X size={22} />
//               </button>
//             </div>

//             {/* Body */}
//             <div className="p-4 sm:p-8">
//               {/* Quantity */}
//               <div
//                 className="mb-6 p-4 rounded-2xl border bg-gray-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
//                 style={{ borderColor: "rgba(197,154,70,.2)" }}
//               >
//                 <div>
//                   <label
//                     className="text-sm font-semibold block"
//                     style={{ color: COLORS.primaryText }}
//                   >
//                     Amount of Bucket(s)
//                   </label>

//                   <p
//                     className="text-xs"
//                     style={{ color: COLORS.secondaryText }}
//                   >
//                     Select quantity of buckets required
//                   </p>
//                 </div>

//                 <div className="flex items-center gap-3">
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setQuantity((prev) => Math.max(1, prev - 1))
//                     }
//                     className="w-10 h-10 rounded-xl border flex items-center justify-center font-bold bg-white text-lg hover:bg-gray-100 transition-colors shadow-sm"
//                     style={{
//                       borderColor: "rgba(197,154,70,.3)",
//                       color: COLORS.primaryText,
//                     }}
//                   >
//                     -
//                   </button>

//                   <input
//                     type="number"
//                     min="1"
//                     value={quantity}
//                     onChange={(e) =>
//                       setQuantity(
//                         Math.max(1, parseInt(e.target.value) || 1)
//                       )
//                     }
//                     className="w-16 h-10 text-center font-bold text-lg rounded-xl border bg-white focus:outline-none focus:ring-2 shadow-sm"
//                     style={{
//                       borderColor: "rgba(197,154,70,.3)",
//                       color: COLORS.primaryText,
//                     }}
//                   />

//                   <button
//                     type="button"
//                     onClick={() => setQuantity((prev) => prev + 1)}
//                     className="w-10 h-10 rounded-xl border flex items-center justify-center font-bold bg-white text-lg hover:bg-gray-100 transition-colors shadow-sm"
//                     style={{
//                       borderColor: "rgba(197,154,70,.3)",
//                       color: COLORS.primaryText,
//                     }}
//                   >
//                     +
//                   </button>
//                 </div>
//               </div>

//               {/* Colour options */}
//               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
//                 {colourPickerProduct.variants.map((variant) => {
//                   const selected = pickerSelectedVariant === variant._id;

//                   return (
//                     <button
//                       key={variant._id}
//                       type="button"
//                       onClick={() =>
//                         setPickerSelectedVariant(variant._id)
//                       }
//                       className={`rounded-2xl border transition-all duration-200 p-3 text-left ${
//                         selected
//                           ? "scale-[1.02] shadow-xl"
//                           : "hover:shadow-lg"
//                       }`}
//                       style={{
//                         borderColor: selected ? COLORS.accent : "#ddd",
//                         borderWidth: selected ? 3 : 1,
//                       }}
//                     >
//                       <div className="relative">
//                         {variant.image?.url ? (
//                           <img
//                             src={variant.image.url}
//                             alt={variant.colourName}
//                             className="w-full h-14 object-cover rounded-xl"
//                           />
//                         ) : (
//                           <div className="w-full h-14 rounded-xl bg-gray-200" />
//                         )}

//                         {selected && (
//                           <div className="absolute top-2 right-2">
//                             <div
//                               className="w-8 h-8 rounded-full flex items-center justify-center text-white"
//                               style={{ background: COLORS.accent }}
//                             >
//                               ✓
//                             </div>
//                           </div>
//                         )}
//                       </div>

//                       <h3
//                         className="mt-4 font-semibold text-sm"
//                         style={{ color: COLORS.primaryText }}
//                       >
//                         {variant.colourName}
//                       </h3>

//                       <p
//                         className="text-xs mt-1"
//                         style={{ color: COLORS.secondaryText }}
//                       >
//                         {variant.colourCode}
//                       </p>
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>

//             {/* Footer */}
//             <div
//               className="border-t p-4 sm:p-6 flex flex-col gap-4 md:flex-row"
//               style={{ borderColor: "rgba(197,154,70,.2)" }}
//             >
//               <button
//                 onClick={closeColourPicker}
//                 className="flex-1 py-4 bg-red-500 text-white rounded-xl border font-semibold hover:bg-red-600 transition-colors"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={handleAddToCart}
//                 disabled={
//                   !pickerSelectedVariant ||
//                   mutation.isPending ||
//                   isProductOutOfStock(colourPickerProduct)
//                 }
//                 className="flex-1 py-4 rounded-xl font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
//                 style={{ background: COLORS.accent }}
//               >
//                 <ShoppingCart size={18} className="inline mr-2" />

//                 {mutation.isPending
//                   ? "Adding to Cart..."
//                   : `Add ${quantity} Bucket${quantity > 1 ? "s" : ""} To Cart`}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Login / Signup Popup */}
//       <ToolAuthModal
//         isOpen={showAuthModal}
//         onClose={() => {
//           setShowAuthModal(false);
//           setPendingCartItem(null);
//         }}
//         onAuthenticated={handleAuthenticated}
//       />

//       <Footer />
//     </main>
//   );
// }





// NEW UPDATE

"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGetProducts, apiAddToCart } from "@/lib/userApi";
import { formatCurrency } from "@/lib/utils";
import { getToken } from "@/lib/endpointRoute";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import ToolAuthModal from "@/components/ToolAuthModal";
import {
  ShoppingCart,
  Search,
  Package,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import LoadingSkeleton from "../dashboard/components/Loading";
import toast from "react-hot-toast";
import Image from "next/image";

const COLORS = {
  bg: "#F8F5F0",
  primaryText: "#1F1F1F",
  secondaryText: "#7A7A7A",
  accent: "#C59A46",
};

interface QA {
  question: string;
  answer: string;
}

interface Variant {
  _id: string;
  colourName: string;
  colourCode: string;
  image?: {
    url: string;
    publicId?: string;
  };
}

interface Product {
  _id: string;
  productName: string;
  productCategory: string | string[];
  productDescription: string;
  price: number;
  discountEnabled?: boolean;
  discountPercentage?: number;
  discountedPrice?: number | null;
  coverageInformation: string;
  productFeatures: string[];
  status: string;
  stockAvailability?: "available" | "out_of_stock";
  fulfilmentType?: "ready_stock" | "made_to_order";
  questions?: QA[];
  productImages?: string[];
  variants: Variant[];
}

interface PendingCartItem {
  productId: string;
  quantity: number;
  selectedColour: string;
}

/*
|--------------------------------------------------------------------------
| PRODUCT CATEGORY HELPERS
|--------------------------------------------------------------------------
| Supports both old products with a single category and new products
| with multiple categories.
*/

const normalizeCategories = (
  value?: string | string[] | null
): string[] => {
  if (Array.isArray(value)) {
    return value.filter(
      (category): category is string =>
        typeof category === "string" && category.trim().length > 0
    );
  }

  return typeof value === "string" && value.trim()
    ? [value.trim()]
    : [];
};

const getStockLabel = (product: Product) =>
  product.stockAvailability === "out_of_stock"
    ? "Out of Stock"
    : "Available";

const getFulfilmentLabel = (product: Product) =>
  product.fulfilmentType === "made_to_order"
    ? "Made to Order"
    : "Ready Stock";

const isProductOutOfStock = (product: Product) =>
  product.stockAvailability === "out_of_stock";

// Always keep the original product price unchanged.
// Use the backend-calculated discountedPrice when available.
const getEffectiveProductPrice = (product: Product): number => {
  if (
    product.discountEnabled &&
    Number(product.discountPercentage) > 0 &&
    Number(product.discountPercentage) <= 100
  ) {
    const backendDiscountedPrice = Number(product.discountedPrice);

    if (
      product.discountedPrice !== null &&
      product.discountedPrice !== undefined &&
      Number.isFinite(backendDiscountedPrice) &&
      backendDiscountedPrice >= 0
    ) {
      return backendDiscountedPrice;
    }

    return Number(
      (
        Number(product.price) *
        (1 - Number(product.discountPercentage) / 100)
      ).toFixed(2)
    );
  }

  return Number(product.price);
};

const hasActiveDiscount = (product: Product): boolean =>
  Boolean(
    product.discountEnabled &&
      Number(product.discountPercentage) > 0 &&
      Number(product.discountPercentage) <= 100
  );

export default function ShopPage() {
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");

  // Track added items: productId -> selectedVariantId
  const [addedItems, setAddedItems] = useState<Record<string, string>>({});

  // Lightbox
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Colour picker modal
  const [colourPickerProduct, setColourPickerProduct] =
    useState<Product | null>(null);
  const [pickerSelectedVariant, setPickerSelectedVariant] = useState("");

  // Quantity
  const [quantity, setQuantity] = useState<number>(1);

  // Info modal
  const [activeInfoProduct, setActiveInfoProduct] =
    useState<Product | null>(null);
  const [openAccordionIndex, setOpenAccordionIndex] =
    useState<number | null>(null);

  // Colour picker per card: productId -> selectedVariantId
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});

  // Authentication popup
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Floating WhatsApp contact panel
  const [showWhatsAppPanel, setShowWhatsAppPanel] = useState(false);

  // Preserve the selected product, colour and quantity during authentication
  const [pendingCartItem, setPendingCartItem] =
    useState<PendingCartItem | null>(null);

  const { data, isLoading } = useQuery<Product[]>({
    queryKey: ["shop-products"],
    queryFn: async () => {
      try {
        const res = await apiGetProducts();
        return res?.products ?? res?.data ?? [];
      } catch {
        return [];
      }
    },
  });

  /*
  |--------------------------------------------------------------------------
  | MULTIPLE CATEGORY FILTERING
  |--------------------------------------------------------------------------
  */

  const category = data
    ? Array.from(
        new Set(
          data.flatMap((product) =>
            normalizeCategories(product.productCategory)
          )
        )
      )
    : [];

  const CATS = ["All", ...category];

  const list = (data || []).filter((p) => p.status === "active");

  const filtered = list
    .filter(
      (p) =>
        cat === "All" ||
        normalizeCategories(p.productCategory).includes(cat)
    )
    .filter(
      (p) =>
        !search ||
        p.productName.toLowerCase().includes(search.toLowerCase())
    );

  const qc = useQueryClient();

  // Close colour picker
  const closeColourPicker = () => {
    setColourPickerProduct(null);
    setPickerSelectedVariant("");
    setQuantity(1);
  };

  // Open colour picker
  const openColourPicker = (product: Product) => {
    if (isProductOutOfStock(product)) {
      toast.error("This product is currently out of stock.");
      return;
    }

    setColourPickerProduct(product);

    const defaultVariant =
      selectedVariants[product._id] ?? product.variants?.[0]?._id ?? "";

    setPickerSelectedVariant(defaultVariant);
    setQuantity(1);
  };

  const mutation = useMutation({
    mutationFn: async ({
      productId,
      quantity,
      selectedColour,
    }: {
      productId: string;
      quantity: number;
      selectedColour: string;
    }) => {
      const res = await apiAddToCart({
        productId,
        quantity,
        selectedColour,
      });

      return { res, productId, selectedColour };
    },

    onSuccess: async (result) => {
      await qc.invalidateQueries({ queryKey: ["cart-product"] });

      toast.success("Colour added to cart!");

      setAddedItems((prev) => ({
        ...prev,
        [result.productId]: result.selectedColour,
      }));

      closeColourPicker();
    },

    onError: (err: Error) => {
      console.error("Add product to cart error:", err);
      toast.error(err.message || "Failed to add to cart");
    },
  });

  // Called after successful login or signup
  const handleAuthenticated = () => {
    setShowAuthModal(false);

    if (pendingCartItem) {
      mutation.mutate(pendingCartItem);
      setPendingCartItem(null);
    }
  };

  // Add selected colour and quantity to cart
  const handleAddToCart = () => {
    if (!colourPickerProduct) return;

    if (isProductOutOfStock(colourPickerProduct)) {
      toast.error("This product is currently out of stock.");
      closeColourPicker();
      return;
    }

    if (!pickerSelectedVariant) {
      toast.error("Please select a colour");
      return;
    }

    if (addedItems[colourPickerProduct._id] === pickerSelectedVariant) {
      toast.error("Already in cart!");
      return;
    }

    const cartItem: PendingCartItem = {
      productId: colourPickerProduct._id,
      quantity: Math.max(1, quantity),
      selectedColour: pickerSelectedVariant,
    };

    setSelectedVariants((prev) => ({
      ...prev,
      [colourPickerProduct._id]: pickerSelectedVariant,
    }));

    const token = getToken();

    if (!token) {
      setPendingCartItem(cartItem);
      setShowAuthModal(true);
      return;
    }

    mutation.mutate(cartItem);
  };

  if (isLoading) return <LoadingSkeleton />;

  return (
    <main className="min-h-screen" style={{ backgroundColor: COLORS.bg }}>
      {/* Discount badge animation */}
      <style jsx global>{`
        @keyframes paintdomain-discount-pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.35;
          }
        }

        .paintdomain-discount-badge {
          animation: paintdomain-discount-pulse 1.8s ease-in-out infinite;
        }

        @keyframes paintdomain-whatsapp-pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.07);
          }
        }

        @keyframes paintdomain-whatsapp-glow {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(37, 211, 102, 0.35),
              0 8px 24px rgba(0, 0, 0, 0.18);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(37, 211, 102, 0),
              0 8px 30px rgba(37, 211, 102, 0.42);
          }
        }

        @keyframes paintdomain-whatsapp-panel-enter {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .paintdomain-whatsapp-button {
          animation: paintdomain-whatsapp-pulse 2.2s ease-in-out infinite,
            paintdomain-whatsapp-glow 2.2s ease-in-out infinite;
        }

        .paintdomain-whatsapp-panel {
          animation: paintdomain-whatsapp-panel-enter 220ms ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .paintdomain-discount-badge,
          .paintdomain-whatsapp-button,
          .paintdomain-whatsapp-panel {
            animation: none;
          }
        }
      `}</style>

      <Navbar />

      {/* Hero */}
      <section
        className="pt-32 pb-10 px-4 sm:px-6 lg:px-8 border-b"
        style={{ borderColor: "rgba(197,154,70,0.18)" }}
      >
        <div className="max-w-7xl mx-auto">
          <p
            className="text-xs font-semibold tracking-[0.2em] uppercase mb-2"
            style={{ color: COLORS.accent }}
          >
            Paint Shop
          </p>

          <h1
            className="font-display text-4xl font-bold leading-tight"
            style={{ color: COLORS.primaryText }}
          >
            Browse Our Collection
          </h1>

          <p className="mt-2 text-sm" style={{ color: COLORS.secondaryText }}>
            {list.length} premium paints available
          </p>
        </div>
      </section>

      {/* Filters */}
      <div
        className="sticky top-[60px] z-20 backdrop-blur-md border-b py-4 px-4 sm:px-6 lg:px-8"
        style={{
          backgroundColor: "rgba(248,245,240,0.92)",
          borderColor: "rgba(197,154,70,0.18)",
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div
            className="flex items-center gap-2 bg-white border rounded-lg px-3.5 py-2.5 w-full sm:w-64 shadow-sm"
            style={{ borderColor: "rgba(197,154,70,0.25)" }}
          >
            <Search
              size={14}
              style={{ color: COLORS.secondaryText }}
              className="flex-shrink-0"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search paints..."
              className="bg-transparent text-sm placeholder:text-gray-400 outline-none flex-1 min-w-0"
              style={{ color: COLORS.primaryText }}
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-sm"
                style={{
                  backgroundColor: cat === c ? COLORS.accent : "#FFFFFF",
                  color: cat === c ? "#FFFFFF" : COLORS.secondaryText,
                  border:
                    cat === c
                      ? `1px solid ${COLORS.accent}`
                      : "1px solid rgba(197,154,70,0.2)",
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <Package
                size={44}
                className="mx-auto mb-3 opacity-40"
                style={{ color: COLORS.secondaryText }}
              />

              <p className="text-sm" style={{ color: COLORS.secondaryText }}>
                No products found
              </p>
            </div>
          ) : (
            <>
              <p
                className="text-xs mb-6 uppercase tracking-wider font-semibold"
                style={{ color: COLORS.secondaryText }}
              >
                {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
              </p>

              {/* Two columns on mobile */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                {filtered.map((p) => {
                  const activeVariantId =
                    selectedVariants[p._id] ?? p.variants?.[0]?._id ?? "";

                  const activeVariant = p.variants?.find(
                    (v) => v._id === activeVariantId
                  );

                  const isAdded = addedItems[p._id] === activeVariantId;

                  const isAdding =
                    mutation.isPending &&
                    mutation.variables?.productId === p._id;

                  const bucketImage = p.productImages?.[0];

                  const outOfStock = isProductOutOfStock(p);

                  return (
                    <div
                      key={p._id}
                      className={`bg-white border rounded-2xl overflow-hidden transition-all duration-300 group flex flex-col ${
                        outOfStock
                          ? "opacity-80"
                          : "hover:-translate-y-1 hover:shadow-md"
                      }`}
                      style={{ borderColor: "rgba(197,154,70,0.2)" }}
                    >
                      {/* Bucket image */}
                      <div className="h-32 sm:h-40 relative flex items-center justify-center overflow-hidden bg-gray-50">
                        {bucketImage ? (
                          <Image
                            src={bucketImage}
                            alt={p.productName}
                            width={400}
                            height={400}
                            onClick={() => setSelectedImage(bucketImage)}
                            className={`h-[85%] w-auto object-contain drop-shadow-md cursor-pointer transition-transform duration-200 z-10 relative ${
                              outOfStock ? "grayscale" : "hover:scale-105"
                            }`}
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        ) : (
                          <Package
                            size={36}
                            className="opacity-20"
                            style={{ color: COLORS.secondaryText }}
                          />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

                        {/* Animated orange discount badge */}
                        {hasActiveDiscount(p) && (
                          <span
                            className="paintdomain-discount-badge absolute top-2 left-2 bg-orange-500 text-white text-[10px] sm:text-xs font-extrabold tracking-wide px-3 py-1.5 rounded-md shadow-lg z-30"
                            style={{
                              boxShadow: "0 3px 12px rgba(249,115,22,0.4)",
                            }}
                          >
                            {Number(p.discountPercentage)}% OFF
                          </span>
                        )}

                        <span className="absolute top-2 right-2 bg-black/50 text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm z-20 max-w-[75%] truncate">
                          {normalizeCategories(p.productCategory).join(", ") ||
                            "Uncategorised"}
                        </span>

                        {outOfStock && (
                          <span className="absolute bottom-2 left-2 bg-red-600 text-white text-[9px] font-bold px-2.5 py-1 rounded-full z-20">
                            OUT OF STOCK
                          </span>
                        )}
                      </div>

                      {/* Product Content */}
                      <div className="p-3 sm:p-5 flex flex-col flex-1">
                        <div>
                          <h3
                            className="font-bold text-sm sm:text-lg leading-tight"
                            style={{ color: COLORS.primaryText }}
                          >
                            {p.productName}
                          </h3>

                          <p
                            className="text-xs sm:text-sm mt-2 line-clamp-3"
                            style={{ color: COLORS.secondaryText }}
                          >
                            {p.productDescription}
                          </p>
                        </div>

                        {/* Price */}
                        <div className="mt-3 sm:mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          {hasActiveDiscount(p) ? (
                            <>
                              <span
                                className="text-lg sm:text-2xl font-bold"
                                style={{ color: COLORS.accent }}
                              >
                                {formatCurrency(getEffectiveProductPrice(p))}
                              </span>

                              <span className="text-xs sm:text-sm line-through text-gray-400">
                                {formatCurrency(p.price)}
                              </span>
                            </>
                          ) : (
                            <span
                              className="text-lg sm:text-2xl font-bold"
                              style={{ color: COLORS.accent }}
                            >
                              {formatCurrency(p.price)}
                            </span>
                          )}
                        </div>

                        {/* Stock and fulfilment information */}
                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                outOfStock ? "bg-red-500" : "bg-green-500"
                              }`}
                            />

                            <span
                              className={`text-[10px] sm:text-xs font-semibold ${
                                outOfStock ? "text-red-600" : "text-green-700"
                              }`}
                            >
                              {getStockLabel(p)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Package
                              size={12}
                              className="flex-shrink-0"
                              style={{ color: COLORS.secondaryText }}
                            />

                            <span
                              className="text-[10px] sm:text-xs"
                              style={{ color: COLORS.secondaryText }}
                            >
                              {getFulfilmentLabel(p)}
                            </span>
                          </div>
                        </div>

                        {/* Features */}
                        {p.productFeatures?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3 sm:mt-4">
                            {p.productFeatures.slice(0, 3).map((feature) => (
                              <span
                                key={feature}
                                className="px-2 py-1 rounded-full text-[9px] sm:text-xs font-medium"
                                style={{
                                  background: "rgba(197,154,70,.08)",
                                  color: COLORS.accent,
                                  border: "1px solid rgba(197,154,70,.25)",
                                }}
                              >
                                {feature}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="mt-auto flex flex-col gap-2 sm:gap-3 pt-4 sm:pt-5">
                          <button
                            type="button"
                            onClick={() => openColourPicker(p)}
                            disabled={outOfStock || isAdding}
                            className={`w-full rounded-xl py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                              outOfStock
                                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                : "hover:scale-[1.02]"
                            }`}
                            style={
                              outOfStock
                                ? undefined
                                : {
                                    background: COLORS.accent,
                                    color: "#fff",
                                  }
                            }
                          >
                            {outOfStock
                              ? "Out of Stock"
                              : isAdding
                                ? "Adding..."
                                : "ADD TO CART"}
                          </button>

                          {((p.questions?.length ?? 0) > 0 ||
                            p.coverageInformation) && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveInfoProduct(p);
                                setOpenAccordionIndex(null);
                              }}
                              className="flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] sm:text-xs font-semibold bg-white border transition-all hover:bg-amber-50/40"
                              style={{
                                borderColor: "rgba(197,154,70,0.3)",
                                color: COLORS.primaryText,
                              }}
                            >
                              <HelpCircle
                                size={13}
                                style={{ color: COLORS.accent }}
                              />
                              See Info &amp; FAQs
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>      {/* Lightbox */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl max-h-[90vh] w-full h-full flex items-center justify-center p-2"
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 z-10 bg-white border text-gray-800 p-2.5 rounded-full hover:bg-gray-100 transition-colors shadow-lg"
              style={{ borderColor: "rgba(197,154,70,0.3)" }}
            >
              <X size={20} />
            </button>

            <Image
              src={selectedImage}
              alt="Expanded"
              width={1600}
              height={1600}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl bg-white p-2"
            />
          </div>
        </div>
      )}

      {/* Info & Q&A Modal */}
      {activeInfoProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="bg-white border rounded-2xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl max-h-[85vh]"
            style={{ borderColor: "rgba(197,154,70,0.3)" }}
          >
            <div
              className="p-5 border-b flex justify-between items-center"
              style={{
                backgroundColor: COLORS.bg,
                borderColor: "rgba(197,154,70,0.2)",
              }}
            >
              <div>
                <span
                  className="text-[10px] font-bold tracking-widest uppercase block mb-0.5"
                  style={{ color: COLORS.accent }}
                >
                  Product Info &amp; FAQ
                </span>

                <h2
                  className="font-bold text-lg leading-tight"
                  style={{ color: COLORS.primaryText }}
                >
                  {activeInfoProduct.productName}
                </h2>
              </div>

              <button
                onClick={() => setActiveInfoProduct(null)}
                className="p-1.5 rounded-lg transition-colors hover:bg-black/5"
                style={{ color: COLORS.secondaryText }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">

              {/* Details grid */}
              <div
                className="grid grid-cols-2 gap-3 text-xs border p-3.5 rounded-xl"
                style={{
                  backgroundColor: COLORS.bg,
                  borderColor: "rgba(197,154,70,0.2)",
                }}
              >
                <div>
                  <p
                    className="mb-0.5 font-medium"
                    style={{ color: COLORS.secondaryText }}
                  >
                    Categories
                  </p>
                  <p
                    className="font-semibold"
                    style={{ color: COLORS.primaryText }}
                  >
                    {normalizeCategories(
                      activeInfoProduct.productCategory
                    ).join(", ") || "Uncategorised"}
                  </p>
                </div>

                <div>
                  <p
                    className="mb-0.5 font-medium"
                    style={{ color: COLORS.secondaryText }}
                  >
                    Coverage
                  </p>
                  <p
                    className="font-semibold"
                    style={{ color: COLORS.primaryText }}
                  >
                    {activeInfoProduct.coverageInformation || "N/A"}
                  </p>
                </div>

                <div>
                  <p
                    className="mb-0.5 font-medium"
                    style={{ color: COLORS.secondaryText }}
                  >
                    Stock Availability
                  </p>
                  <p
                    className={`font-semibold ${
                      isProductOutOfStock(activeInfoProduct)
                        ? "text-red-600"
                        : "text-green-700"
                    }`}
                  >
                    {getStockLabel(activeInfoProduct)}
                  </p>
                </div>

                <div>
                  <p
                    className="mb-0.5 font-medium"
                    style={{ color: COLORS.secondaryText }}
                  >
                    Fulfilment Type
                  </p>
                  <p
                    className="font-semibold"
                    style={{ color: COLORS.primaryText }}
                  >
                    {getFulfilmentLabel(activeInfoProduct)}
                  </p>
                </div>
              </div>

              {/* FAQ accordion */}
              {activeInfoProduct.questions &&
                activeInfoProduct.questions.length > 0 && (
                  <div>
                    <h4
                      className="text-xs font-semibold uppercase tracking-wider mb-3"
                      style={{ color: COLORS.primaryText }}
                    >
                      Frequently Asked Questions
                    </h4>

                    <div className="space-y-2">
                      {activeInfoProduct.questions.map((item, index) => {
                        const isOpen = openAccordionIndex === index;

                        return (
                          <div
                            key={index}
                            className="border rounded-xl overflow-hidden bg-white"
                            style={{ borderColor: "rgba(197,154,70,0.2)" }}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenAccordionIndex(
                                  isOpen ? null : index
                                )
                              }
                              className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-amber-50/30 transition-colors"
                            >
                              <span
                                className="text-xs font-semibold leading-relaxed"
                                style={{
                                  color: isOpen
                                    ? COLORS.accent
                                    : COLORS.primaryText,
                                }}
                              >
                                {item.question}
                              </span>

                              {isOpen ? (
                                <ChevronUp
                                  size={14}
                                  style={{ color: COLORS.accent }}
                                  className="flex-shrink-0"
                                />
                              ) : (
                                <ChevronDown
                                  size={14}
                                  style={{ color: COLORS.secondaryText }}
                                  className="flex-shrink-0"
                                />
                              )}
                            </button>

                            {isOpen && (
                              <div
                                className="px-4 pb-4 pt-1 border-t text-xs leading-relaxed"
                                style={{
                                  backgroundColor: COLORS.bg,
                                  borderColor: "rgba(197,154,70,0.15)",
                                  color: COLORS.secondaryText,
                                }}
                              >
                                {item.answer}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>

            <div
              className="p-4 border-t flex justify-end"
              style={{
                backgroundColor: COLORS.bg,
                borderColor: "rgba(197,154,70,0.2)",
              }}
            >
              <button
                type="button"
                onClick={() => setActiveInfoProduct(null)}
                className="px-4 py-2 text-white font-semibold rounded-lg text-xs hover:opacity-90 transition-opacity shadow-sm"
                style={{ backgroundColor: COLORS.accent }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}      {/* Colour Picker Modal */}
      {colourPickerProduct && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div
              className="flex items-center justify-between p-6 border-b"
              style={{ borderColor: "rgba(197,154,70,.2)" }}
            >
              <div>
                <p
                  className="uppercase text-xs tracking-[.3em]"
                  style={{ color: COLORS.accent }}
                >
                  Choose Colour
                </p>

                <h2
                  className="font-bold text-2xl mt-2"
                  style={{ color: COLORS.primaryText }}
                >
                  {colourPickerProduct.productName}
                </h2>

                <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  {hasActiveDiscount(colourPickerProduct) ? (
                    <>
                      <span
                        className="text-lg font-bold"
                        style={{ color: COLORS.accent }}
                      >
                        {formatCurrency(
                          getEffectiveProductPrice(colourPickerProduct)
                        )}
                      </span>

                      <span className="text-sm line-through text-gray-400">
                        {formatCurrency(colourPickerProduct.price)}
                      </span>
                    </>
                  ) : (
                    <span
                      className="text-lg font-bold"
                      style={{ color: COLORS.accent }}
                    >
                      {formatCurrency(colourPickerProduct.price)}
                    </span>
                  )}
                </div>

                {colourPickerProduct.productFeatures?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {colourPickerProduct.productFeatures.map((feature) => (
                      <span
                        key={feature}
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: "rgba(197,154,70,.08)",
                          color: COLORS.accent,
                          border: "1px solid rgba(197,154,70,.25)",
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={closeColourPicker}
                className="p-3 rounded-xl hover:bg-gray-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-8">
              {/* Quantity */}
              <div
                className="mb-6 p-4 rounded-2xl border bg-gray-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                style={{ borderColor: "rgba(197,154,70,.2)" }}
              >
                <div>
                  <label
                    className="text-sm font-semibold block"
                    style={{ color: COLORS.primaryText }}
                  >
                    Amount of Bucket(s)
                  </label>

                  <p
                    className="text-xs"
                    style={{ color: COLORS.secondaryText }}
                  >
                    Select quantity of buckets required
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((prev) => Math.max(1, prev - 1))
                    }
                    className="w-10 h-10 rounded-xl border flex items-center justify-center font-bold bg-white text-lg hover:bg-gray-100 transition-colors shadow-sm"
                    style={{
                      borderColor: "rgba(197,154,70,.3)",
                      color: COLORS.primaryText,
                    }}
                  >
                    -
                  </button>

                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(1, parseInt(e.target.value) || 1)
                      )
                    }
                    className="w-16 h-10 text-center font-bold text-lg rounded-xl border bg-white focus:outline-none focus:ring-2 shadow-sm"
                    style={{
                      borderColor: "rgba(197,154,70,.3)",
                      color: COLORS.primaryText,
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setQuantity((prev) => prev + 1)}
                    className="w-10 h-10 rounded-xl border flex items-center justify-center font-bold bg-white text-lg hover:bg-gray-100 transition-colors shadow-sm"
                    style={{
                      borderColor: "rgba(197,154,70,.3)",
                      color: COLORS.primaryText,
                    }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Colour options */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {colourPickerProduct.variants.map((variant) => {
                  const selected = pickerSelectedVariant === variant._id;

                  return (
                    <button
                      key={variant._id}
                      type="button"
                      onClick={() =>
                        setPickerSelectedVariant(variant._id)
                      }
                      className={`rounded-2xl border transition-all duration-200 p-3 text-left ${
                        selected
                          ? "scale-[1.02] shadow-xl"
                          : "hover:shadow-lg"
                      }`}
                      style={{
                        borderColor: selected ? COLORS.accent : "#ddd",
                        borderWidth: selected ? 3 : 1,
                      }}
                    >
                      <div className="relative">
                        {variant.image?.url ? (
                          <img
                            src={variant.image.url}
                            alt={variant.colourName}
                            className="w-full h-14 object-cover rounded-xl"
                          />
                        ) : (
                          <div className="w-full h-14 rounded-xl bg-gray-200" />
                        )}

                        {selected && (
                          <div className="absolute top-2 right-2">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                              style={{ background: COLORS.accent }}
                            >
                              ✓
                            </div>
                          </div>
                        )}
                      </div>

                      <h3
                        className="mt-4 font-semibold text-sm"
                        style={{ color: COLORS.primaryText }}
                      >
                        {variant.colourName}
                      </h3>

                      <p
                        className="text-xs mt-1"
                        style={{ color: COLORS.secondaryText }}
                      >
                        {variant.colourCode}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div
              className="border-t p-4 sm:p-6 flex flex-col gap-4 md:flex-row"
              style={{ borderColor: "rgba(197,154,70,.2)" }}
            >
              <button
                onClick={closeColourPicker}
                className="flex-1 py-4 bg-red-500 text-white rounded-xl border font-semibold hover:bg-red-600 transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={handleAddToCart}
                disabled={
                  !pickerSelectedVariant ||
                  mutation.isPending ||
                  isProductOutOfStock(colourPickerProduct)
                }
                className="flex-1 py-4 rounded-xl font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                style={{ background: COLORS.accent }}
              >
                <ShoppingCart size={18} className="inline mr-2" />

                {mutation.isPending
                  ? "Adding to Cart..."
                  : `Add ${quantity} Bucket${quantity > 1 ? "s" : ""} To Cart`}
              </button>
            </div>
          </div>
        </div>
      )}      {/* Login / Signup Popup */}
      <ToolAuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          setPendingCartItem(null);
        }}
        onAuthenticated={handleAuthenticated}
      />

      {/* Floating WhatsApp Contact Widget */}
      <div className="fixed top-1/2 -translate-y-1/2 right-4 sm:right-7 z-[70] flex flex-col items-end gap-3">
        {showWhatsAppPanel && (
          <div className="paintdomain-whatsapp-panel w-[min(350px,calc(100vw-2rem))] overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-200">
            <div
              className="flex items-center gap-3 px-5 py-4 text-white"
              style={{ backgroundColor: "#075E46" }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <svg
                  viewBox="0 0 32 32"
                  className="h-6 w-6"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M16.02 3C8.85 3 3.02 8.78 3.02 15.9c0 2.27.6 4.49 1.74 6.46L3 29l6.83-1.78a13.1 13.1 0 0 0 6.19 1.56h.01c7.17 0 13-5.79 13-12.9 0-3.45-1.35-6.69-3.8-9.13A12.9 12.9 0 0 0 16.02 3Zm0 23.6h-.01c-1.9 0-3.76-.51-5.38-1.49l-.39-.23-4.05 1.06 1.08-3.93-.25-.4a10.67 10.67 0 0 1-1.64-5.71c0-5.87 4.8-10.64 10.65-10.64 2.84 0 5.51 1.1 7.52 3.12a10.55 10.55 0 0 1 3.12 7.52c0 5.87-4.79 10.7-10.65 10.7Zm5.85-7.99c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.72.16-.21.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.58-.95-.84-1.59-1.88-1.78-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.72-1.72-.99-2.35-.26-.61-.52-.53-.72-.54h-.61c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.67s1.16 3.1 1.32 3.31c.16.21 2.28 3.47 5.52 4.86.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.29-.22-.61-.38Z" />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">
                  Paintdomain Support
                </p>
                <p className="text-xs text-white/80">
                  We're here to help
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowWhatsAppPanel(false)}
                aria-label="Close WhatsApp contact panel"
                className="rounded-full p-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5">
              <p className="text-sm font-semibold text-gray-900">
                Can't find what you're looking for?
              </p>

              <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Tell us what you need. Our team will be happy to help you find
                the right paint or product.
              </p>

              <a
                href="https://wa.me/2348084999530?text=Hello%20Paintdomain%2C%20I%20am%20browsing%20your%20shop%20and%20need%20help%20finding%20a%20product."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition hover:brightness-95 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                style={{ backgroundColor: "#25D366" }}
              >
                <svg
                  viewBox="0 0 32 32"
                  className="h-5 w-5"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M16.02 3C8.85 3 3.02 8.78 3.02 15.9c0 2.27.6 4.49 1.74 6.46L3 29l6.83-1.78a13.1 13.1 0 0 0 6.19 1.56h.01c7.17 0 13-5.79 13-12.9 0-3.45-1.35-6.69-3.8-9.13A12.9 12.9 0 0 0 16.02 3Zm0 23.6h-.01c-1.9 0-3.76-.51-5.38-1.49l-.39-.23-4.05 1.06 1.08-3.93-.25-.4a10.67 10.67 0 0 1-1.64-5.71c0-5.87 4.8-10.64 10.65-10.64 2.84 0 5.51 1.1 7.52 3.12a10.55 10.55 0 0 1 3.12 7.52c0 5.87-4.79 10.7-10.65 10.7Zm5.85-7.99c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.72.16-.21.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.58-.95-.84-1.59-1.88-1.78-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.72-1.72-.99-2.35-.26-.61-.52-.53-.72-.54h-.61c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.67s1.16 3.1 1.32 3.31c.16.21 2.28 3.47 5.52 4.86.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.29-.22-.61-.38Z" />
                </svg>

                Chat with us on WhatsApp
              </a>

              <p className="mt-3 text-center text-[11px] text-gray-400">
                WhatsApp support · Paintdomain
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          {!showWhatsAppPanel && (
            <button
              type="button"
              onClick={() => setShowWhatsAppPanel(true)}
              className="hidden sm:block rounded-full border border-green-100 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Can't find what you need?{" "}
              <span className="text-green-700">Chat with us</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowWhatsAppPanel((open) => !open)}
            aria-label={
              showWhatsAppPanel
                ? "Close WhatsApp contact"
                : "Open WhatsApp contact"
            }
            aria-expanded={showWhatsAppPanel}
            className="paintdomain-whatsapp-button flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-green-300"
            style={{ backgroundColor: "#25D366" }}
          >
            {showWhatsAppPanel ? (
              <X size={25} />
            ) : (
              <svg
                viewBox="0 0 32 32"
                className="h-8 w-8"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M16.02 3C8.85 3 3.02 8.78 3.02 15.9c0 2.27.6 4.49 1.74 6.46L3 29l6.83-1.78a13.1 13.1 0 0 0 6.19 1.56h.01c7.17 0 13-5.79 13-12.9 0-3.45-1.35-6.69-3.8-9.13A12.9 12.9 0 0 0 16.02 3Zm0 23.6h-.01c-1.9 0-3.76-.51-5.38-1.49l-.39-.23-4.05 1.06 1.08-3.93-.25-.4a10.67 10.67 0 0 1-1.64-5.71c0-5.87 4.8-10.64 10.65-10.64 2.84 0 5.51 1.1 7.52 3.12a10.55 10.55 0 0 1 3.12 7.52c0 5.87-4.79 10.7-10.65 10.7Zm5.85-7.99c-.32-.16-1.9-.94-2.2-1.05-.3-.11-.51-.16-.72.16-.21.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.58-.95-.84-1.59-1.88-1.78-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.38.48-.57.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.72-1.72-.99-2.35-.26-.61-.52-.53-.72-.54h-.61c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.67s1.16 3.1 1.32 3.31c.16.21 2.28 3.47 5.52 4.86.77.33 1.37.53 1.84.68.77.24 1.47.21 2.02.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.14-.29-.22-.61-.38Z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <Footer />
    </main>
  );
}