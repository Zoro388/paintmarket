
// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import {
//   useMutation,
//   useQuery,
//   useQueryClient,
// } from "@tanstack/react-query";
// import toast from "react-hot-toast";

// import {
//   apiUpdateCartItem,
//   apiGetCart,
//   apiRemoveFromCart,
//   apiAddToCart,
// } from "@/lib/userApi";

// import { formatCurrency } from "@/lib/utils";

// import Navbar from "@/components/landing/Navbar";
// import Footer from "@/components/landing/Footer";

// import {
//   ShoppingCart,
//   Trash2,
//   Minus,
//   Plus,
//   Loader,
//   ArrowRight,
//   ArrowLeft,
//   MapPin,
//   CheckCircle,
//   Package,
//   Mail,
//   Wrench,
// } from "lucide-react";

// import Modal from "../test/component/modal";

// interface Variant {
//   _id: string;
//   colourName: string;
//   colourCode: string;
//   image?: { url: string; publicId?: string };
// }

// interface Product {
//   _id: string;
//   productName: string;
//   productCategory: string;
//   productDescription: string;
//   price: number;
//   discountEnabled?: boolean;
//   moqEnabled?: boolean;
//   minimumOrderQuantity?: number;
//   discountPercentage?: number;
//   discountedPrice?: number | null;
//   stockQuantity: number;
//   coverageInformation: string;
//   productFeatures: string[];
//   status: string;
//   productImages?: string[];
//   variants: Variant[];
// }

// interface Tool {
//   _id: string;
//   name: string;
//   description: string;
//   price: number;
//   images?: string[];
// }

// interface CartItem {
//   itemType?: "product" | "tool";
//   product?: Product | null;
//   tool?: Tool | null;
//   quantity: number;
//   selectedColour?: string;
// }

// const NIGERIA_STATES = [
//   "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
//   "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo",
//   "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa",
//   "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
//   "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
//   "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe",
//   "Zamfara",
// ];

// const STEPS = ["Cart", "Delivery", "Confirm"];

// const DELIVERY_FEE_PER_BUCKET = 7300;
// const FREE_DELIVERY_MINIMUM = 50;
// const ABUJA_STATE = "FCT - Abuja";

// /*
// |--------------------------------------------------------------------------
// | FORTISHIELD WAX POLISH PRODUCT DETAILS
// |--------------------------------------------------------------------------
// */

// const WAX_POLISH_PRODUCT_ID = "6a7c6d0e7d4c96152db55d6d";
// const WAX_POLISH_VARIANT_ID = "6b12708d0a4ac6d47508e672";

// const WAX_POLISH_PRODUCT_IMAGE = "/images/wax%20bucket.png";
// const WAX_POLISH_BEFORE_IMAGE = "/images/wax-polish-before.png";
// const WAX_POLISH_AFTER_IMAGE = "/images/wax-polish-after.png";

// const inputCls =
//   "w-full bg-brand-raised border border-brand-border text-white placeholder-brand-subtle px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-accent/60 transition-all";

// export default function CartPage() {
//   const router = useRouter();

//   const [step, setStep] = useState(0);
// const [showPayModal, setShowPayModal] = useState(false);

// const [fulfilmentMethod, setFulfilmentMethod] =
//   useState<"pickup" | "weighbill">("weighbill");

// const [showReturnPolicy, setShowReturnPolicy] = useState(false);
//   const [returnPolicyAccepted, setReturnPolicyAccepted] = useState(false);
//   const [notes, setNotes] = useState("");

//   // Controls the enlarged Wax Polish advert image.
//   const [zoomedImage, setZoomedImage] = useState<string | null>(null);

//   // Close enlarged image when Escape is pressed.
//   useEffect(() => {
//     if (!zoomedImage) return;

//     const handleEscape = (event: KeyboardEvent) => {
//       if (event.key === "Escape") {
//         setZoomedImage(null);
//       }
//     };

//     window.addEventListener("keydown", handleEscape);

//     return () => {
//       window.removeEventListener("keydown", handleEscape);
//     };
//   }, [zoomedImage]);

//   const [delivery, setDelivery] = useState({
//     fullName: "",
//     phoneNumber: "",
//     deliveryAddress: "",
//     state: "",
//     city: "",
//     emailAddress: "",
//   });

//   const qc = useQueryClient();

//   const {
//     data: fetchedItems,
//     isLoading,
//   } = useQuery<CartItem[]>({
//     queryKey: ["cart-product"],
//     queryFn: async () => {
//       const res = await apiGetCart();
//       const rawItems = res?.cart?.items ?? res?.data ?? [];
//       return rawItems as CartItem[];
//     },
//   });

//   const [cart, setCart] = useState<CartItem[]>([]);
//   const [cartInitialized, setCartInitialized] = useState(false);

//   useEffect(() => {
//     if (fetchedItems) {
//       setCart(fetchedItems);
//       setCartInitialized(true);
//     }
//   }, [fetchedItems]);

//   // Identify tool items.
//   const isToolItem = (item: CartItem) =>
//     item.itemType === "tool" || !!item.tool;

//   // Get item ID.
//   const getItemId = (item: CartItem) =>
//     isToolItem(item)
//       ? item.tool?._id || ""
//       : item.product?._id || "";

//   // Get item name.
//   const getItemName = (item: CartItem) =>
//     isToolItem(item)
//       ? item.tool?.name || "Tool"
//       : item.product?.productName || "Paint Product";

//   // Check whether a product has a valid active discount.
//   const getDiscountPercentage = (item: CartItem): number => {
//     if (isToolItem(item) || !item.product) return 0;

//     const product = item.product;
//     const percentage = Number(product.discountPercentage);

//     if (
//       product.discountEnabled !== true ||
//       !Number.isFinite(percentage) ||
//       percentage <= 0 ||
//       percentage > 100
//     ) {
//       return 0;
//     }

//     return percentage;
//   };

//   // Get the original item price.
//   const getOriginalItemPrice = (item: CartItem) =>
//     Number(
//       isToolItem(item)
//         ? item.tool?.price || 0
//         : item.product?.price || 0
//     );

//   // Get the actual price after discount, when applicable.
//   const getItemPrice = (item: CartItem) => {
//     const originalPrice = getOriginalItemPrice(item);
//     const discountPercentage = getDiscountPercentage(item);

//     if (!discountPercentage) return originalPrice;

//     const backendDiscountedPrice = Number(
//       item.product?.discountedPrice
//     );

//     if (
//       item.product?.discountedPrice !== null &&
//       item.product?.discountedPrice !== undefined &&
//       Number.isFinite(backendDiscountedPrice) &&
//       backendDiscountedPrice >= 0
//     ) {
//       return backendDiscountedPrice;
//     }

//     return Math.round(
//       (originalPrice * (1 - discountPercentage / 100) +
//         Number.EPSILON) *
//         100
//     ) / 100;
//   };

//   // Get item image.
//   const getItemImage = (item: CartItem) => {
//     if (isToolItem(item)) {
//       return item.tool?.images?.[0] || "";
//     }

//     const variant = item.product?.variants?.find(
//       (v) => v._id === item.selectedColour
//     );

//     return (
//       variant?.image?.url ||
//       item.product?.productImages?.[0] ||
//       ""
//     );
//   };

//   // Get selected paint variant.
//   const getSelectedVariant = (
//     item: CartItem
//   ): Variant | undefined => {
//     if (isToolItem(item)) return undefined;

//     return item.product?.variants?.find(
//       (v) => v._id === item.selectedColour
//     );
//   };


//   /*
//   |--------------------------------------------------------------------------
//   | WAX POLISH PROMOTION
//   |--------------------------------------------------------------------------
//   | Each qualifying paint product is calculated separately.
//   |
//   | 1–28 Gravitex buckets = 1 Wax Polish
//   | 29–56 Gravitex buckets = 2 Wax Polish
//   | 57–84 Gravitex buckets = 3 Wax Polish
//   |
//   | 1–28 Trowel Paint buckets = 1 Wax Polish
//   | 29–56 Trowel Paint buckets = 2 Wax Polish
//   | 57–84 Trowel Paint buckets = 3 Wax Polish
//   |
//   | Recommended quantities are added together.
//   |--------------------------------------------------------------------------
//   */

//   const gravitexBuckets = cart.reduce((total, item) => {
//     if (isToolItem(item)) return total;

//     const name = getItemName(item).toLowerCase();

//     return name.includes("gravitex")
//       ? total + item.quantity
//       : total;
//   }, 0);

//   const trowelPaintBuckets = cart.reduce((total, item) => {
//     if (isToolItem(item)) return total;

//     const name = getItemName(item).toLowerCase();

//     return name.includes("trowel paint")
//       ? total + item.quantity
//       : total;
//   }, 0);

//   const recommendedWaxPolishQuantity =
//     Math.ceil(gravitexBuckets / 28) +
//     Math.ceil(trowelPaintBuckets / 28);

//   const existingWaxPolishQuantity = cart.reduce(
//     (total, item) => {
//       if (isToolItem(item)) return total;

//       return getItemName(item)
//         .toLowerCase()
//         .includes("wax polish")
//         ? total + item.quantity
//         : total;
//     },
//     0
//   );

//   const waxPolishQuantityToAdd = Math.max(
//     0,
//     recommendedWaxPolishQuantity -
//       existingWaxPolishQuantity
//   );

//   // Add the exact Wax Polish product when the customer clicks.
// const waxPolishMutation = useMutation({
//   mutationFn: (payload: {
//     productId: string;
//     quantity: number;
//     selectedColour: string;
//   }) => apiAddToCart(payload),

//   onSuccess: async () => {
//     await qc.invalidateQueries({
//       queryKey: ["cart-product"],
//     });

//     toast.success(
//       "Wax Polish successfully added to your cart!"
//     );
//   },

//   onError: (err: any) => {
//     toast.error(
//       err?.response?.data?.message ||
//         err?.message ||
//         "Unable to add Wax Polish to your cart."
//     );
//   },
// });

//   const handleAddWaxPolish = () => {
//     if (waxPolishQuantityToAdd <= 0) {
//       toast.error(
//         "You already have the recommended Wax Polish quantity."
//       );
//       return;
//     }

//     waxPolishMutation.mutate({
//       productId: WAX_POLISH_PRODUCT_ID,
//       quantity: waxPolishQuantityToAdd,
//       selectedColour: WAX_POLISH_VARIANT_ID,
//     });
//   };

//   // Update quantity.
//   const updateQtyMutation = useMutation({
//     mutationFn: ({
//       itemId,
//       itemType,
//       quantity,
//     }: {
//       itemId: string;
//       itemType: "product" | "tool";
//       quantity: number;
//     }) =>
//       apiUpdateCartItem(itemId, {
//         quantity,
//         itemType,
//       }),

//     onSuccess: (_data, variables) => {
//       setCart((prev) =>
//         prev.map((item) =>
//           getItemId(item) === variables.itemId &&
//           (isToolItem(item) ? "tool" : "product") ===
//             variables.itemType
//             ? { ...item, quantity: variables.quantity }
//             : item
//         )
//       );

//       qc.invalidateQueries({
//         queryKey: ["cart-product"],
//       });

//       toast.success("Cart updated!");
//     },

//     onError: (err: any) => {
//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to update cart"
//       );
//     },
//   });

//   // Remove item from cart.
//   const removeMutation = useMutation({
//     mutationFn: ({
//       itemId,
//       itemType,
//     }: {
//       itemId: string;
//       itemType: "product" | "tool";
//     }) => apiRemoveFromCart(itemId, itemType),

//     onSuccess: (_data, variables) => {
//       setCart((prev) =>
//         prev.filter(
//           (item) =>
//             !(
//               getItemId(item) === variables.itemId &&
//               (isToolItem(item) ? "tool" : "product") ===
//                 variables.itemType
//             )
//         )
//       );

//       qc.invalidateQueries({
//         queryKey: ["cart-product"],
//       });

//       toast.success("Item removed!");
//     },

//     onError: (err: any) => {
//       toast.error(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Failed to remove item"
//       );
//     },
//   });

//   const handleQtyChange = (
//     item: CartItem,
//     delta: number
//   ) => {
//     const nextQty = Math.max(
//       1,
//       item.quantity + delta
//     );

//     if (nextQty === item.quantity) return;

//     updateQtyMutation.mutate({
//       itemId: getItemId(item),
//       itemType: isToolItem(item) ? "tool" : "product",
//       quantity: nextQty,
//     });
//   };

//   const handleQtyInput = (
//     item: CartItem,
//     rawValue: string
//   ) => {
//     const parsed = parseInt(rawValue, 10);

//     if (Number.isNaN(parsed) || parsed < 1) return;

//     updateQtyMutation.mutate({
//       itemId: getItemId(item),
//       itemType: isToolItem(item) ? "tool" : "product",
//       quantity: parsed,
//     });
//   };

//   // Subtotal uses discounted prices where applicable.
//   const subtotal = cart.reduce(
//     (acc, item) =>
//       acc + getItemPrice(item) * item.quantity,
//     0
//   );

//   // Count paint buckets only.
//   const totalBuckets = cart.reduce(
//     (acc, item) =>
//       acc + (isToolItem(item) ? 0 : item.quantity),
//     0
//   );

//   // Count tools.
//   const totalTools = cart.reduce(
//     (acc, item) =>
//       acc + (isToolItem(item) ? item.quantity : 0),
//     0
//   );

//   // Abuja free delivery for 50 or more paint buckets.
// // Abuja free delivery for 50 or more paint buckets.
// const isAbuja = delivery.state === ABUJA_STATE;

// const qualifiesForFreeDelivery =
//   fulfilmentMethod === "weighbill" &&
//   isAbuja &&
//   totalBuckets >= FREE_DELIVERY_MINIMUM;

// // Customer pickup attracts no delivery fee.
// const deliveryFee =
//   fulfilmentMethod === "pickup"
//     ? 0
//     : qualifiesForFreeDelivery
//       ? 0
//       : totalBuckets * DELIVERY_FEE_PER_BUCKET;

// const total = subtotal + deliveryFee;

// const canGoToDelivery = cart.length > 0;

// const canGoToConfirm = Boolean(
//   delivery.fullName.trim() &&
//     delivery.phoneNumber.trim() &&
//     (
//       fulfilmentMethod === "pickup" ||
//       (
//         delivery.deliveryAddress.trim() &&
//         delivery.state &&
//         delivery.city.trim()
//       )
//     ) &&
//     delivery.emailAddress.trim() &&
//     /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
//       delivery.emailAddress
//     )
// );

//   const goNext = () => {
//     if (step === 0 && !canGoToDelivery) {
//       toast.error("Your cart is empty");
//       return;
//     }

//     if (step === 1 && !canGoToConfirm) {
//       toast.error("Please fill in all delivery fields");
//       return;
//     }

//     setStep((s) =>
//       Math.min(s + 1, STEPS.length - 1)
//     );
//   };

//   const goBack = () => {
//     setStep((s) => Math.max(s - 1, 0));
//   };

//   return (
//     <main className="bg-brand-black min-h-screen">
//       <Navbar />

//       {/* Header */}
//       <section className="pt-32 pb-8 px-4 sm:px-6 lg:px-8 border-b border-brand-border/40">
//         <div className="max-w-5xl mx-auto">
//           <p className="text-brand-accent text-xs font-semibold tracking-[0.2em] uppercase mb-2">
//             Checkout
//           </p>

//           <h1 className="font-display text-4xl font-bold text-white">
//             Your Cart
//           </h1>
//         </div>
//       </section>

//       {/* Stepper */}
//       <section className="px-4 sm:px-6 lg:px-8 pt-8">
//         <div className="max-w-5xl mx-auto">
//           <div className="flex items-center">
//             {STEPS.map((label, i) => (
//               <div
//                 key={label}
//                 className="flex items-center flex-1 last:flex-none"
//               >
//                 <div className="flex items-center gap-2.5">
//                   <div
//                     className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
//                     ${
//                       i < step
//                         ? "bg-brand-accent text-brand-black"
//                         : i === step
//                         ? "bg-brand-accent text-brand-black ring-4 ring-brand-accent-muted"
//                         : "bg-brand-raised border border-brand-border text-brand-mid"
//                     }`}
//                   >
//                     {i < step ? (
//                       <CheckCircle size={15} />
//                     ) : (
//                       i + 1
//                     )}
//                   </div>

//                   <span
//                     className={`text-sm font-medium hidden sm:inline ${
//                       i <= step
//                         ? "text-white"
//                         : "text-brand-mid"
//                     }`}
//                   >
//                     {label}
//                   </span>
//                 </div>

//                 {i < STEPS.length - 1 && (
//                   <div
//                     className={`flex-1 h-px mx-3 transition-colors ${
//                       i < step
//                         ? "bg-brand-accent"
//                         : "bg-brand-border"
//                     }`}
//                   />
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Content */}
//       <section className="py-10 px-4 sm:px-6 lg:px-8">
//         <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-8">

//           {/* Main Panel */}
//           <div className="lg:col-span-2 bg-brand-card border border-brand-border rounded-2xl p-6 lg:p-8">

//             {/* STEP 0 - Cart */}
//             {step === 0 && (
//               <div className="flex flex-col gap-5">
//                 <h2 className="font-display text-xl font-bold text-white">
//                   Review Your Items
//                 </h2>

//                 {isLoading || !cartInitialized ? (
//                   <div className="py-16 flex justify-center">
//                     <Loader
//                       size={26}
//                       className="animate-spin text-brand-accent"
//                     />
//                   </div>
//                 ) : cart.length === 0 ? (
//                   <div className="py-16 text-center flex flex-col items-center gap-3">
//                     <Package
//                       size={40}
//                       className="text-brand-border"
//                     />

//                     <p className="text-brand-mid text-sm">
//                       Your cart is empty
//                     </p>

//                     <a
//                       href="/shop"
//                       className="text-brand-accent text-sm underline underline-offset-4"
//                     >
//                       Browse the shop
//                     </a>
//                   </div>
//                 ) : (
//                   <div className="flex flex-col gap-3">
//                     {cart.map((item, index) => {
//                       const toolItem = isToolItem(item);
//                       const itemId = getItemId(item);
//                       const itemType = toolItem
//                         ? "tool"
//                         : "product";

//                       const itemName = getItemName(item);
//                       const itemPrice = getItemPrice(item);
//                       const originalPrice = getOriginalItemPrice(item);
//                       const discountPercentage = getDiscountPercentage(item);
//                       const itemImage = getItemImage(item);

//                       const selectedVariant =
//                         getSelectedVariant(item);

//                       const isUpdating =
//                         updateQtyMutation.isPending &&
//                         updateQtyMutation.variables?.itemId === itemId &&
//                         updateQtyMutation.variables?.itemType === itemType;

//                       const isRemoving =
//                         removeMutation.isPending &&
//                         removeMutation.variables?.itemId === itemId &&
//                         removeMutation.variables?.itemType === itemType;

//                       return (
//                         <div
//                           key={`${itemType}-${itemId}-${item.selectedColour || ""}-${index}`}
//                           className="flex flex-col sm:flex-row gap-4 bg-brand-raised border border-brand-border rounded-xl p-4"
//                         >
//                           {/* Image */}
//                           <div className="w-full sm:w-24 h-24 rounded-xl overflow-hidden bg-brand-card border border-brand-border flex-shrink-0">
//                             {itemImage ? (
//                               <img
//                                 src={itemImage}
//                                 alt={itemName}
//                                 className="w-full h-full object-cover"
//                               />
//                             ) : (
//                               <div className="w-full h-full flex items-center justify-center text-brand-mid">
//                                 {toolItem ? (
//                                   <Wrench size={28} />
//                                 ) : (
//                                   <Package size={28} />
//                                 )}
//                               </div>
//                             )}
//                           </div>

//                           {/* Details */}
//                           <div className="flex-1 flex flex-col gap-3">
//                             <div className="flex justify-between items-start gap-3">
//                               <div>
//                                 <h3 className="text-white font-semibold text-base">
//                                   {itemName}
//                                 </h3>

//                                 <p className="text-brand-mid text-xs mt-1">
//                                   {toolItem
//                                     ? "Professional Tool"
//                                     : item.product?.productCategory}
//                                 </p>

//                                 {toolItem ? (
//                                   <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-accent">
//                                     <Wrench size={11} />
//                                     Tool
//                                   </span>
//                                 ) : (
//                                   <div className="mt-2 flex flex-wrap gap-2">
//                                     <span className="px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-accent">
//                                       {selectedVariant?.colourName ??
//                                         "Unknown Colour"}
//                                     </span>

//                                     <span className="px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-mid">
//                                       {selectedVariant?.colourCode ?? ""}
//                                     </span>
//                                   </div>
//                                 )}
//                               </div>

//                               <button
//                                 type="button"
//                                 disabled={isRemoving}
//                                 onClick={() =>
//                                   removeMutation.mutate({
//                                     itemId,
//                                     itemType,
//                                   })
//                                 }
//                                 className="text-brand-subtle hover:text-red-400 transition-colors disabled:opacity-50"
//                               >
//                                 {isRemoving ? (
//                                   <Loader
//                                     size={16}
//                                     className="animate-spin"
//                                   />
//                                 ) : (
//                                   <Trash2 size={16} />
//                                 )}
//                               </button>
//                             </div>

//                             {/* Quantity */}
//                             <div className="flex items-center gap-3">
//                               <span className="text-xs text-brand-mid">
//                                 Quantity
//                               </span>

//                               <div className="flex items-center bg-brand-card border border-brand-border rounded-md">
//                                 <button
//                                   type="button"
//                                   onClick={() =>
//                                     handleQtyChange(item, -1)
//                                   }
//                                   disabled={isUpdating}
//                                   className="p-2 text-white disabled:opacity-40"
//                                 >
//                                   <Minus size={12} />
//                                 </button>

//                                 <input
//                                   type="number"
//                                   min={1}
//                                   value={item.quantity}
//                                   disabled={isUpdating}
//                                   onChange={(e) =>
//                                     handleQtyInput(
//                                       item,
//                                       e.target.value
//                                     )
//                                   }
//                                   className="bg-transparent text-white text-center w-12 outline-none"
//                                 />

//                                 <button
//                                   type="button"
//                                   onClick={() =>
//                                     handleQtyChange(item, 1)
//                                   }
//                                   disabled={isUpdating}
//                                   className="p-2 text-white disabled:opacity-40"
//                                 >
//                                   <Plus size={12} />
//                                 </button>
//                               </div>

//                               {isUpdating && (
//                                 <Loader
//                                   size={12}
//                                   className="animate-spin text-brand-accent"
//                                 />
//                               )}
//                             </div>

//                             {/* Price */}
//                             <div className="flex items-center justify-between pt-2 border-t border-brand-border">
//                               <div>
//                                 <p className="text-brand-mid text-xs">
//                                   Unit Price
//                                 </p>

//                                 <div className="flex flex-wrap items-center gap-2 mt-1">
//                                   {discountPercentage > 0 && (
//                                     <span className="text-brand-mid text-xs line-through">
//                                       {formatCurrency(originalPrice)}
//                                     </span>
//                                   )}

//                                   <p className="text-white font-medium">
//                                     {formatCurrency(itemPrice)}
//                                   </p>

//                                   {discountPercentage > 0 && (
//                                     <span className="inline-flex items-center rounded-full bg-green-500/15 border border-green-500/30 px-2 py-0.5 text-[10px] font-bold text-green-400">
//                                       {discountPercentage}% OFF
//                                     </span>
//                                   )}
//                                 </div>
//                               </div>

//                               <div className="text-right">
//                                 <p className="text-brand-mid text-xs">
//                                   Total
//                                 </p>

//                                 <p className="text-brand-accent font-bold text-lg">
//                                   {formatCurrency(
//                                     itemPrice * item.quantity
//                                   )}
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}

//                     {/* WAX POLISH ADVERT */}
//                     {recommendedWaxPolishQuantity > 0 &&
//                       waxPolishQuantityToAdd > 0 && (
//                         <div className="mt-5 overflow-hidden rounded-2xl border border-brand-accent/30 bg-brand-raised">
//                           <div className="p-5 sm:p-6">
//                             <p className="text-brand-accent text-xs font-bold uppercase tracking-[0.18em] mb-2">
//                               Recommended for your project
//                             </p>

//                             <h3 className="text-white text-xl sm:text-2xl font-bold mb-2">
//                               Give Your Paintwork a Better Finish with Wax Polish
//                             </h3>

//                             <p className="text-brand-mid text-sm leading-relaxed mb-5">
//                               Complete your painting project with Fortishield
//                               Wax Polish. It helps give your Gravitex and
//                               Marble Trowel Paint a richer, glossy finish
//                               while adding an extra layer of protection.
//                             </p>

//                             {/* MAIN WAX POLISH PRODUCT IMAGE */}
//                             <div className="mb-4">
//                               <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
//                                 <img
//                                   src={WAX_POLISH_PRODUCT_IMAGE}
//                                   alt="Fortishield Wax Polish product bucket"
//                                   onClick={() =>
//                                     setZoomedImage(
//                                       WAX_POLISH_PRODUCT_IMAGE
//                                     )
//                                   }
//                                   className="w-full h-56 sm:h-72 object-contain cursor-zoom-in hover:opacity-90 transition"
//                                 />
//                               </div>

//                               <p className="text-center text-brand-mid text-xs font-semibold mt-2">
//                                 FORTISHIELD WAX POLISH
//                               </p>
//                             </div>

//                             {/* BEFORE AND AFTER IMAGES */}
//                             <div className="grid grid-cols-2 gap-3 mb-5">
//                               <div>
//                                 <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
//                                   <img
//                                     src={WAX_POLISH_BEFORE_IMAGE}
//                                     alt="Surface before Wax Polish"
//                                     onClick={() =>
//                                       setZoomedImage(
//                                         WAX_POLISH_BEFORE_IMAGE
//                                       )
//                                     }
//                                     className="w-full h-36 sm:h-48 object-cover cursor-zoom-in hover:opacity-90 transition"
//                                   />
//                                 </div>

//                                 <p className="text-center text-brand-mid text-xs font-semibold mt-2">
//                                   BEFORE
//                                 </p>
//                               </div>

//                               <div>
//                                 <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
//                                   <img
//                                     src={WAX_POLISH_AFTER_IMAGE}
//                                     alt="Surface after Wax Polish"
//                                     onClick={() =>
//                                       setZoomedImage(
//                                         WAX_POLISH_AFTER_IMAGE
//                                       )
//                                     }
//                                     className="w-full h-36 sm:h-48 object-cover cursor-zoom-in hover:opacity-90 transition"
//                                   />
//                                 </div>

//                                 <p className="text-center text-brand-accent text-xs font-semibold mt-2">
//                                   AFTER
//                                 </p>
//                               </div>
//                             </div>

//                             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//                               <div>
//                                 <p className="text-white font-semibold">
//                                   Recommended quantity:{" "}
//                                   {recommendedWaxPolishQuantity} Wax Polish
//                                 </p>

//                                 {existingWaxPolishQuantity > 0 && (
//                                   <p className="text-brand-mid text-xs mt-1">
//                                     Already in your cart:{" "}
//                                     {existingWaxPolishQuantity}
//                                   </p>
//                                 )}

//                                 <p className="text-brand-mid text-xs mt-1">
//                                   Additional quantity to add:{" "}
//                                   {waxPolishQuantityToAdd}
//                                 </p>
//                               </div>

//                               <button
//                                 type="button"
//                                 onClick={handleAddWaxPolish}
//                                 disabled={waxPolishMutation.isPending}
//                                 className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-bold text-brand-black transition-all hover:bg-brand-accent-lt disabled:cursor-not-allowed disabled:opacity-50"
//                               >
//                                 {waxPolishMutation.isPending ? (
//                                   <>
//                                     <Loader
//                                       size={16}
//                                       className="animate-spin"
//                                     />
//                                     Please wait...
//                                   </>
//                                 ) : (
//                                   <>
//                                     I'm Interested – Add Wax Polish
//                                     <ArrowRight size={16} />
//                                   </>
//                                 )}
//                               </button>
//                             </div>
//                           </div>
//                         </div>
//                       )}
//                   </div>
//                 )}
//               </div>
//             )}            {/* STEP 1 - Delivery */}
//             {step === 1 && (
//               <div className="flex flex-col gap-5">
//                 <div className="flex items-center gap-2.5">
//                   <div className="w-9 h-9 rounded-lg bg-brand-accent-muted border border-brand-accent/20 flex items-center justify-center">
//                     <MapPin
//                       size={16}
//                       className="text-brand-accent"
//                     />
//                   </div>

//                   <div>
//                     <h2 className="font-display text-xl font-bold text-white">
//                       Delivery Details
//                     </h2>

//                     <p className="text-brand-mid text-xs mt-0.5">
//                       Where should we deliver your order?
//                     </p>
//                   </div>
//                 </div>


// {/* FULFILMENT METHOD */}
// <div className="flex flex-col gap-3">
//   <label className="text-brand-lt-gray text-sm font-semibold">
//     How would you like to receive your order? *
//   </label>

//   <div className="grid sm:grid-cols-2 gap-3">
//     <button
//       type="button"
//       onClick={() => setFulfilmentMethod("pickup")}
//       className={`rounded-xl border p-4 text-left transition-all ${
//         fulfilmentMethod === "pickup"
//           ? "border-brand-accent bg-brand-accent/10 ring-1 ring-brand-accent"
//           : "border-brand-border bg-brand-raised hover:border-brand-accent/50"
//       }`}
//     >
//       <div className="flex items-center justify-between mb-2">
//         <span className="text-white font-semibold">
//           Customer Pickup
//         </span>

//         {fulfilmentMethod === "pickup" && (
//           <span className="text-brand-accent text-xs font-bold">
//             SELECTED
//           </span>
//         )}
//       </div>

//       <p className="text-brand-mid text-xs leading-relaxed">
//         Place your order online and collect it from our company
//         outlet after Paintdomain confirms that it is ready.
//       </p>

//       <p className="text-green-500 font-bold text-sm mt-3">
//         No Logistics Fee
//       </p>
//     </button>

//     <button
//       type="button"
//       onClick={() => setFulfilmentMethod("weighbill")}
//       className={`rounded-xl border p-4 text-left transition-all ${
//         fulfilmentMethod === "weighbill"
//           ? "border-brand-accent bg-brand-accent/10 ring-1 ring-brand-accent"
//           : "border-brand-border bg-brand-raised hover:border-brand-accent/50"
//       }`}
//     >
//       <div className="flex items-center justify-between mb-2">
//         <span className="text-white font-semibold">
//           Weighbill Delivery
//         </span>

//         {fulfilmentMethod === "weighbill" && (
//           <span className="text-brand-accent text-xs font-bold">
//             SELECTED
//           </span>
//         )}
//       </div>

//       <p className="text-brand-mid text-xs leading-relaxed">
//         Have your order sent to your preferred delivery location
//         through our weighbill delivery process.
//       </p>

//       <p className="text-brand-accent font-bold text-sm mt-3">
//         Delivery Fee Applies
//       </p>
//     </button>
//   </div>
// </div>



//                 {/* Full Name + Phone */}
//                 <div className="grid sm:grid-cols-2 gap-4">
//                   <div className="flex flex-col gap-1.5">
//                     <label className="text-brand-lt-gray text-xs font-medium">
//                       Full Name *
//                     </label>

//                     <input
//                       value={delivery.fullName}
//                       onChange={(e) =>
//                         setDelivery((p) => ({
//                           ...p,
//                           fullName: e.target.value,
//                         }))
//                       }
//                       placeholder="John Doe"
//                       className={inputCls}
//                     />
//                   </div>

//                   <div className="flex flex-col gap-1.5">
//                     <label className="text-brand-lt-gray text-xs font-medium">
//                       Phone Number *
//                     </label>

//                     <input
//                       type="tel"
//                       value={delivery.phoneNumber}
//                       onChange={(e) =>
//                         setDelivery((p) => ({
//                           ...p,
//                           phoneNumber: e.target.value,
//                         }))
//                       }
//                       placeholder="08012345678"
//                       className={inputCls}
//                     />
//                   </div>
//                 </div>


//                 {fulfilmentMethod === "weighbill" && (
//                 <div className="flex flex-col gap-1.5">
//                   <label className="text-brand-lt-gray text-xs font-medium">
//                     Delivery Address *
//                   </label>

//                   <input
//                     value={delivery.deliveryAddress}
//                     onChange={(e) =>
//                       setDelivery((p) => ({
//                         ...p,
//                         deliveryAddress: e.target.value,
//                       }))
//                     }
//                     placeholder="House number, street name, area"
//                     className={inputCls}
//                   />
//                 </div>

//                 <div className="grid sm:grid-cols-2 gap-4">
//                   <div className="flex flex-col gap-1.5">
//                     <label className="text-brand-lt-gray text-xs font-medium">
//                       State *
//                     </label>

//                     <select
//                       value={delivery.state}
//                       onChange={(e) =>
//                         setDelivery((p) => ({
//                           ...p,
//                           state: e.target.value,
//                         }))
//                       }
//                       className={`${inputCls} cursor-pointer`}
//                     >
//                       <option value="">Select state</option>

//                       {NIGERIA_STATES.map((s) => (
//                         <option key={s} value={s}>
//                           {s}
//                         </option>
//                       ))}
//                     </select>
//                   </div>

//                   <div className="flex flex-col gap-1.5">
//                     <label className="text-brand-lt-gray text-xs font-medium">
//                       City *
//                     </label>

//                     <input
//                       value={delivery.city}
//                       onChange={(e) =>
//                         setDelivery((p) => ({
//                           ...p,
//                           city: e.target.value,
//                         }))
//                       }
//                       placeholder="e.g. Lekki, Wuse II..."
//                       className={inputCls}
//                     />
//                   </div>
//                 </div> )}

//                 <div className="flex flex-col gap-1.5">
//                   <label className="text-brand-lt-gray text-xs font-medium">
//                     Email Address *
//                   </label>

//                   <div className="relative">
//                     <Mail
//                       size={14}
//                       className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-subtle"
//                     />

//                     <input
//                       type="email"
//                       value={delivery.emailAddress}
//                       onChange={(e) =>
//                         setDelivery((p) => ({
//                           ...p,
//                           emailAddress: e.target.value,
//                         }))
//                       }
//                       placeholder="you@example.com"
//                       className={`${inputCls} pl-9`}
//                     />
//                   </div>
//                 </div>

//                 <div className="flex flex-col gap-1.5">
//                   <label className="text-brand-lt-gray text-xs font-medium">
//                     Order Notes (optional)
//                   </label>

//                   <textarea
//                     value={notes}
//                     onChange={(e) => setNotes(e.target.value)}
//                     rows={3}
//                     placeholder="Delivery instructions, special handling, etc."
//                     className={`${inputCls} resize-none`}
//                   />
//                 </div>
//               </div>
//             )}

//             {/* STEP 2 - Confirm */}
//             {step === 2 && (
//               <div className="flex flex-col gap-5">
//                 <h2 className="font-display text-xl font-bold text-white">
//                   Confirm Your Order
//                 </h2>

//                 {/* Items */}
//                 <div>
//                   <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
//                     Items
//                   </p>

//                   <div className="flex flex-col gap-2">
//                     {cart.map((item, index) => {
//                       const toolItem = isToolItem(item);
//                       const itemName = getItemName(item);
//                       const itemPrice = getItemPrice(item);
//                       const originalPrice = getOriginalItemPrice(item);
//                       const discountPercentage = getDiscountPercentage(item);
//                       const itemImage = getItemImage(item);
//                       const selectedVariant =
//                         getSelectedVariant(item);

//                       return (
//                         <div
//                           key={`${getItemId(item)}-${index}`}
//                           className="flex items-center justify-between bg-brand-raised border border-brand-border rounded-lg px-4 py-3 text-sm gap-3"
//                         >
//                           <div className="flex items-center gap-3 min-w-0">
//                             <div className="w-12 h-12 rounded-lg overflow-hidden border border-brand-border bg-brand-card flex-shrink-0">
//                               {itemImage ? (
//                                 <img
//                                   src={itemImage}
//                                   alt={itemName}
//                                   className="w-full h-full object-cover"
//                                 />
//                               ) : (
//                                 <div className="w-full h-full flex items-center justify-center text-brand-mid">
//                                   {toolItem ? (
//                                     <Wrench size={18} />
//                                   ) : (
//                                     <Package size={18} />
//                                   )}
//                                 </div>
//                               )}
//                             </div>

//                             <div className="min-w-0">
//                               <p className="text-white font-medium truncate">
//                                 {itemName}
//                               </p>

//                               <p className="text-brand-mid text-xs">
//                                 {toolItem
//                                   ? "Tool"
//                                   : selectedVariant?.colourName ??
//                                     "Unknown Colour"}
//                               </p>

//                               <p className="text-brand-subtle text-[11px]">
//                                 Qty: {item.quantity}
//                               </p>

//                               {discountPercentage > 0 && (
//                                 <span className="inline-flex mt-1 rounded-full bg-green-500/15 border border-green-500/30 px-2 py-0.5 text-[10px] font-bold text-green-400">
//                                   {discountPercentage}% OFF
//                                 </span>
//                               )}
//                             </div>
//                           </div>

//                           <div className="text-right flex-shrink-0">
//                             {discountPercentage > 0 && (
//                               <p className="text-brand-mid text-xs line-through">
//                                 {formatCurrency(
//                                   originalPrice * item.quantity
//                                 )}
//                               </p>
//                             )}

//                             <span className="text-brand-accent font-semibold">
//                               {formatCurrency(
//                                 itemPrice * item.quantity
//                               )}
//                             </span>
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 </div>                {/* Delivery To */}
//                 <div>
//                   <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
//                     Delivery To
//                   </p>

//                   <div className="bg-brand-raised border border-brand-border rounded-lg p-4 text-sm flex flex-col gap-1">
//                     <p className="text-white font-medium">
//                       {delivery.fullName}
//                     </p>

//                     <p className="text-brand-mid text-xs">
//                       {delivery.phoneNumber} ·{" "}
//                       {delivery.emailAddress}
//                     </p>

//                     <p className="text-brand-mid text-xs">
//                       {delivery.deliveryAddress}
//                     </p>

//                     <p className="text-brand-mid text-xs">
//                       {delivery.city}, {delivery.state}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Price Summary */}
//                 <div className="bg-brand-raised border border-brand-border rounded-lg p-4 flex flex-col gap-2">
//                   <div className="flex justify-between text-sm">
//                     <span className="text-brand-mid">
//                       Products & Tools Subtotal
//                     </span>

//                     <span className="text-white">
//                       {formatCurrency(subtotal)}
//                     </span>
//                   </div>

//                   <div className="flex justify-between text-sm">
//                     <span className="text-brand-mid">
//                       Paint Buckets
//                     </span>

//                     <span className="text-white">
//                       {totalBuckets}
//                     </span>
//                   </div>

//                   <div className="flex justify-between text-sm">
//                     <span className="text-brand-mid">
//                       Tools
//                     </span>

//                     <span className="text-white">
//                       {totalTools}
//                     </span>
//                   </div>

//                   <div className="flex justify-between text-sm">
//                     <span className="text-brand-mid">
//                       Delivery Fee
//                     </span>

//                     <span className="text-white">
//                       {qualifiesForFreeDelivery ? (
//                         <span className="text-green-500 font-bold">
//                           FREE
//                         </span>
//                       ) : (
//                         formatCurrency(deliveryFee)
//                       )}
//                     </span>
//                   </div>

//                   {qualifiesForFreeDelivery && (
//                     <p className="text-green-500 text-xs">
//                       Your order qualifies for free delivery in Abuja.
//                     </p>
//                   )}

//                   <div className="flex justify-between border-t border-brand-border pt-2 mt-1">
//                     <span className="text-white font-semibold">
//                       Total Amount
//                     </span>

//                     <span className="text-brand-accent font-bold">
//                       {formatCurrency(total)}
//                     </span>
//                   </div>
//                 </div>

//                 {notes && (
//                   <div>
//                     <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
//                       Notes
//                     </p>

//                     <div className="bg-brand-raised border border-brand-border rounded-lg p-4 text-sm text-brand-lt-gray">
//                       {notes}
//                     </div>
//                   </div>
//                 )}

//                 {/* REQUIRED RETURN / REFUND POLICY ACCEPTANCE */}
//                 <div className="mt-2 rounded-2xl border-2 border-brand-accent/60 bg-brand-raised p-5 sm:p-6 shadow-lg shadow-black/20">
//                   <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
//                     <p className="text-white font-bold text-base sm:text-lg">
//                       Before You Pay: Return &amp; Refund Policy
//                     </p>
//                     <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
//                       Required
//                     </span>
//                   </div>

//                   <p className="text-brand-lt-gray text-sm leading-relaxed mb-4">
//                     Please review Paintdomain&apos;s Return, Refund, Exchange and
//                     Order Cancellation Policy. You must tick the checkbox below
//                     before the Pay Now button becomes available.
//                   </p>

//                   <label className="flex items-start gap-3 rounded-xl border border-brand-border bg-brand-card p-4 cursor-pointer hover:border-brand-accent/60 transition-colors">
//                     <input
//                       type="checkbox"
//                       checked={returnPolicyAccepted}
//                       onChange={(e) => setReturnPolicyAccepted(e.target.checked)}
//                       className="mt-0.5 h-5 w-5 shrink-0 accent-brand-accent cursor-pointer"
//                       aria-label="Accept Paintdomain Return, Refund, Exchange and Order Cancellation Policy"
//                     />
//                     <span className="text-sm sm:text-base text-white font-medium leading-relaxed">
//                       I have read, understood and agree to Paintdomain&apos;s
//                       Return, Refund, Exchange and Order Cancellation Policy.
//                     </span>
//                   </label>

//                   <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
//                     <span className="text-brand-mid">Want to read the terms first?</span>
//                     <button
//                       type="button"
//                       onClick={() => setShowReturnPolicy(true)}
//                       className="inline-flex items-center gap-1.5 font-bold text-brand-accent underline underline-offset-4 hover:text-brand-accent-lt"
//                     >
//                       Click here to read the full policy
//                       <ArrowRight size={14} />
//                     </button>
//                   </div>

//                   {!returnPolicyAccepted && (
//                     <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs sm:text-sm text-amber-300">
//                       Please tick the checkbox above to enable the Pay Now button.
//                     </p>
//                   )}

//                   {returnPolicyAccepted && (
//                     <p className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-green-400">
//                       <span aria-hidden="true">✓</span>
//                       Policy accepted. You can now proceed to payment.
//                     </p>
//                   )}
//                 </div>
//               </div>
//             )}

//             {/* Navigation */}
//             <div className="flex items-center justify-between mt-8 pt-6 border-t border-brand-border/50">
//               <button
//                 type="button"
//                 onClick={goBack}
//                 disabled={step === 0}
//                 className="flex items-center gap-2 text-brand-mid hover:text-white text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors px-4 py-2.5 rounded-lg border border-brand-border hover:border-brand-border-lt"
//               >
//                 <ArrowLeft size={14} />
//                 Back
//               </button>

//               {step < STEPS.length - 1 ? (
//                 <button
//                   type="button"
//                   onClick={goNext}
//                   className="flex items-center gap-2 bg-brand-accent text-brand-black font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-accent-lt transition-all text-sm"
//                 >
//                   Continue
//                   <ArrowRight size={14} />
//                 </button>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={() => {
//                     if (!returnPolicyAccepted) {
//                       toast.error("Please accept the Return and Refund Policy before payment.");
//                       return;
//                     }
//                     setShowPayModal(true);
//                   }}
//                   disabled={!canGoToConfirm || !returnPolicyAccepted}
//                   className="flex items-center gap-2 bg-brand-accent text-brand-black font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-accent-lt transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Pay Now
//                   <ArrowRight size={14} />
//                 </button>
//               )}
//             </div>
//           </div>

//           {/* Order Summary Sidebar */}
//           <div className="bg-brand-card border border-brand-border rounded-2xl p-6 h-fit flex flex-col gap-5">
//             <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
//               <ShoppingCart
//                 size={18}
//                 className="text-brand-accent"
//               />
//               Order Summary
//             </h2>

//             <div className="flex flex-col gap-3 border-b border-brand-border/60 pb-4">
//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-brand-mid">
//                   Products & Tools
//                 </span>

//                 <span className="text-white font-medium">
//                   {formatCurrency(subtotal)}
//                 </span>
//               </div>

//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-brand-mid">
//                   Paint Buckets
//                 </span>

//                 <span className="text-white font-medium">
//                   {totalBuckets}
//                 </span>
//               </div>

//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-brand-mid">
//                   Delivery Fee
//                 </span>

//                 <span className="text-white font-medium">
//                   {qualifiesForFreeDelivery ? (
//                     <span className="text-green-500 font-bold">
//                       FREE
//                     </span>
//                   ) : (
//                     formatCurrency(deliveryFee)
//                   )}
//                 </span>
//               </div>

//               {qualifiesForFreeDelivery && (
//                 <p className="text-green-500 text-xs">
//                   Abuja free delivery applied.
//                 </p>
//               )}
//             </div>

//             <div className="flex items-center justify-between">
//               <span className="text-white text-sm font-semibold">
//                 Total Amount
//               </span>

//               <span className="text-brand-accent font-bold text-xl font-display">
//                 {formatCurrency(total)}
//               </span>
//             </div>
//           </div>
//         </div>
//       </section>      {/* RETURN / REFUND POLICY MODAL */}
//       {showReturnPolicy && (
//         <div
//           className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
//           role="dialog"
//           aria-modal="true"
//           aria-labelledby="return-policy-title"
//           onClick={() => setShowReturnPolicy(false)}
//         >
//           <div
//             className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl flex flex-col"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-brand-border">
//               <div>
//                 <p className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-1">
//                   PAINTDOMAIN
//                 </p>
//                 <h2 id="return-policy-title" className="text-white text-lg sm:text-xl font-bold">
//                   Return, Refund, Exchange &amp; Order Cancellation Policy
//                 </h2>
//                 <p className="text-brand-mid text-xs mt-1">
//                   Please read these terms before proceeding with payment.
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => setShowReturnPolicy(false)}
//                 className="shrink-0 w-9 h-9 rounded-lg border border-brand-border text-brand-mid hover:text-white hover:bg-brand-raised"
//                 aria-label="Close policy"
//               >
//                 ×
//               </button>
//             </div>

//             <div className="overflow-y-auto p-5 sm:p-6 space-y-5 text-sm text-brand-lt-gray leading-relaxed">
//               <p>
//                 At Paintdomain, we are committed to providing quality paints,
//                 painting materials, tools and related products, alongside a
//                 reliable shopping experience. This policy explains the
//                 conditions under which return, refund, exchange and order
//                 cancellation requests may be considered.
//               </p>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">1. Order Confirmation and Acceptance</h3>
//                 <p>Customers are responsible for reviewing product names, quantities, colours, sizes, specifications, prices and delivery details before payment. Once payment is completed, the order will be processed in accordance with Paintdomain&apos;s fulfilment procedures. Please contact Paintdomain immediately if you notice an error before dispatch. Orders may be reviewed where there are payment, stock availability or fulfilment concerns.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">2. Return Policy</h3>
//                 <p>Eligible change-of-mind return requests must be submitted within seven (7) calendar days of receiving the product. To qualify, the product must be unused, unopened, in its original packaging and condition, without damage, alteration or signs of use, and include all supplied accessories and components. Proof of purchase or a valid order reference is required.</p>
//                 <p className="mt-2">Opened, used, partially used, mixed, tinted or specially prepared paint products are not eligible for change-of-mind returns. Products damaged through customer handling, storage, misuse or negligence do not qualify for change-of-mind returns. All returns require approval before the product is sent back. Paintdomain may inspect returned products before approving a return, exchange or refund.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">3. Damaged, Defective or Incorrect Products</h3>
//                 <p>Customers should notify Paintdomain as soon as possible, preferably within forty-eight (48) hours of delivery, if a product is damaged, defective or incorrect. Customers may be asked to provide an order reference, clear photographs or videos, a description of the issue and other reasonable information needed to assess the complaint.</p>
//                 <p className="mt-2">Where Paintdomain confirms that a product was damaged before delivery, defective or supplied incorrectly due to Paintdomain&apos;s error, the customer may qualify for a replacement, exchange for the correct product where available, or refund where replacement or exchange is unavailable or otherwise appropriate. Paintdomain will bear reasonable return or replacement delivery costs where the issue is attributable to Paintdomain. Customers should retain the affected product and packaging until instructions are provided.</p>
//                 <p className="mt-2">The 48-hour period helps Paintdomain investigate delivery issues promptly. It does not remove consumer rights relating to defects or issues that could not reasonably have been discovered within that period.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">4. Refund Policy</h3>
//                 <p>Refunds may be considered for approved returns, incorrect or defective products where a refund is the appropriate resolution, paid orders Paintdomain cannot fulfil, eligible cancellations, or where required by applicable law. Approved refunds will generally be made through the original payment method where supported.</p>
//                 <p className="mt-2">Refund processing may take approximately seven (7) to fourteen (14) business days after approval, depending on the payment provider and the customer&apos;s financial institution. Delivery charges are generally non-refundable for change-of-mind returns. Where a refund results from an error attributable to Paintdomain, delivery charges paid for the affected order will be considered for reimbursement. Partial refunds will be limited to the eligible item or affected portion of the order, including any applicable delivery adjustment. Customers will be notified when a refund has been approved and processed.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">5. Product Exchanges</h3>
//                 <p>Exchanges are subject to approval and product availability. They may be considered for incorrect, damaged or defective products, or eligible unopened and unused products. Requests to exchange paint for a different colour or specification will only be considered where the paint remains unopened, unused and in its original condition. Opened, mixed, tinted or specially prepared paint cannot be exchanged simply because the customer changes their mind.</p>
//                 <p className="mt-2">Where an exchange involves a price difference, the customer may be required to pay the outstanding balance. If the replacement costs less, the difference may be refunded or otherwise settled as agreed with Paintdomain.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">6. Order Cancellation</h3>
//                 <p>Customers should contact Paintdomain as soon as possible to request cancellation. Requests received before an order has been processed, prepared or dispatched may be considered for cancellation and refund. Once an order has been processed, prepared, dispatched or handed over for delivery, cancellation may no longer be possible.</p>
//                 <p className="mt-2">Made-to-order, mixed, tinted or specially prepared products may not qualify for cancellation once preparation or production has commenced, except where required by law or agreed otherwise by Paintdomain. If Paintdomain cancels a paid order because it cannot fulfil it, the customer will be entitled to an appropriate refund.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">7. Non-Returnable and Non-Exchangeable Products</h3>
//                 <p>Unless required by law or approved by Paintdomain, change-of-mind returns and exchanges do not apply to opened or partially used paint, mixed, tinted or specially prepared paint, products prepared specifically to a customer&apos;s requirements, products damaged through customer misuse, negligence or improper storage, products returned without original packaging or essential components where this affects resale condition, or products showing signs of use or alteration.</p>
//                 <p className="mt-2">These exclusions do not prevent a valid claim where a product is defective, incorrectly supplied or otherwise covered by applicable consumer protection rights.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">8. Delivery and Return Shipping</h3>
//                 <p>Customers must follow Paintdomain&apos;s instructions when returning an approved product and must not send products to an address without first receiving return instructions. For approved change-of-mind returns, the customer will generally bear the return shipping cost. Where a return is necessary because Paintdomain supplied an incorrect, damaged or defective product, Paintdomain will bear reasonable return or replacement delivery costs. Returned products must be packaged properly to prevent further damage during transportation.</p>
//               </section>              <section>
//                 <h3 className="text-white font-semibold mb-2">9. How to Request a Return, Refund or Exchange</h3>
//                 <p>Contact Paintdomain through its official customer support channels and provide your full name, order number or transaction reference, product name and quantity, reason for the request, and relevant photographs or videos where applicable. Paintdomain will review the request and communicate the next steps. Do not send products back before receiving return instructions.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">10. Consumer Rights</h3>
//                 <p>Paintdomain reserves the right to assess each request based on the circumstances and this policy. Nothing in this policy is intended to exclude, restrict or override consumer rights or legal protections available under applicable laws and regulations in Nigeria. Where any provision conflicts with applicable consumer protection law, the relevant legal requirements will prevail.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">11. Policy Updates</h3>
//                 <p>Paintdomain may review and update this policy to reflect changes in its operations, products, services or applicable legal requirements. Updated policies will be published on the Paintdomain website with their effective date. The policy presented to the customer at checkout will form the basis of the customer&apos;s acceptance, subject to applicable law.</p>
//               </section>

//               <section>
//                 <h3 className="text-white font-semibold mb-2">12. Customer Acknowledgement and Consent</h3>
//                 <p>By ticking the acceptance checkbox before proceeding to payment, the customer confirms that they have read and understood this policy; understand the conditions for returns, exchanges and refunds; understand that opened, used, mixed, tinted or specially prepared paint is generally not eligible for change-of-mind returns; have reviewed their order details; and agree to proceed with payment subject to these terms. Acceptance does not remove consumer rights protected by applicable law.</p>
//               </section>

//               <p className="border-t border-brand-border pt-4 text-brand-accent font-semibold">
//                 PAINTDOMAIN — Quality Products. Reliable Service. Customer Satisfaction.
//               </p>
//             </div>

//             <div className="p-4 sm:px-6 border-t border-brand-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
//               <button
//                 type="button"
//                 onClick={() => setShowReturnPolicy(false)}
//                 className="px-4 py-2.5 rounded-lg border border-brand-border text-brand-mid hover:text-white text-sm font-medium"
//               >
//                 Close
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setShowReturnPolicy(false)}
//                 className="px-5 py-2.5 rounded-lg bg-brand-accent text-brand-black hover:bg-brand-accent-lt text-sm font-bold"
//               >
//                 Back to Checkout
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Payment Modal */}
//       {showPayModal && (
//         <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
//           <Modal
//   customerInfo={{
//     fullName: delivery.fullName,
//     phoneNumber: delivery.phoneNumber,
//     emailAddress: delivery.emailAddress,
//     deliveryAddress: delivery.deliveryAddress,
//     state: delivery.state,
//     city: delivery.city,
//     notes: notes,
//   }}
//   cartItems={cart}
//   fulfilmentMethod={fulfilmentMethod}
//   onClose={() => setShowPayModal(false)}
// />
//         </div>
//       )}

//       {/* ZOOMED WAX POLISH IMAGE POPUP */}
//       {zoomedImage && (
//         <div
//           className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
//           onClick={() => setZoomedImage(null)}
//           role="dialog"
//           aria-modal="true"
//           aria-label="Enlarged Wax Polish advert image"
//         >
//           {/* Close Button */}
//           <button
//             type="button"
//             onClick={() => setZoomedImage(null)}
//             className="absolute top-5 right-5 z-[101] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white text-3xl flex items-center justify-center transition-colors"
//             aria-label="Close enlarged image"
//           >
//             &times;
//           </button>

//           {/* Enlarged Image */}
//           <img
//             src={zoomedImage}
//             alt="Enlarged Wax Polish advert"
//             onClick={(e) => e.stopPropagation()}
//             className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl cursor-zoom-out"
//           />

//           <p className="absolute bottom-5 left-0 right-0 text-center text-white/70 text-xs">
//             Click outside the image or press Escape to close
//           </p>
//         </div>
//       )}

//       <Footer />
//     </main>
//   );
// }



"use client";

import { useState, useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  apiUpdateCartItem,
  apiGetCart,
  apiRemoveFromCart,
  apiAddToCart,
} from "@/lib/userApi";

import { formatCurrency } from "@/lib/utils";

import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";

import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  Loader,
  ArrowRight,
  ArrowLeft,
  MapPin,
  CheckCircle,
  Package,
  Mail,
  Wrench,
} from "lucide-react";

import Modal from "../test/component/modal";

interface Variant {
  _id: string;
  colourName: string;
  colourCode: string;
  image?: { url: string; publicId?: string };
}

interface Product {
  _id: string;
  productName: string;
  productCategory: string;
  productDescription: string;
  price: number;
  discountEnabled?: boolean;
  moqEnabled?: boolean;
  minimumOrderQuantity?: number;
  discountPercentage?: number;
  discountedPrice?: number | null;
  stockQuantity: number;
  coverageInformation: string;
  productFeatures: string[];
  status: string;
  productImages?: string[];
  variants: Variant[];
}

interface Tool {
  _id: string;
  name: string;
  description: string;
  price: number;
  images?: string[];
}

interface CartItem {
  itemType?: "product" | "tool";
  product?: Product | null;
  tool?: Tool | null;
  quantity: number;
  selectedColour?: string;
}

const NIGERIA_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo",
  "Ekiti", "Enugu", "FCT - Abuja", "Gombe", "Imo", "Jigawa",
  "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe",
  "Zamfara",
];

const STEPS = ["Cart", "Delivery", "Confirm"];

const DELIVERY_FEE_PER_BUCKET = 7300;
const FREE_DELIVERY_MINIMUM = 50;
const ABUJA_STATE = "FCT - Abuja";

/*
|--------------------------------------------------------------------------
| FORTISHIELD WAX POLISH PRODUCT DETAILS
|--------------------------------------------------------------------------
*/

const WAX_POLISH_PRODUCT_ID = "6a7c6d0e7d4c96152db55d6d";
const WAX_POLISH_VARIANT_ID = "6b12708d0a4ac6d47508e672";

const WAX_POLISH_PRODUCT_IMAGE = "/images/wax%20bucket.png";
const WAX_POLISH_BEFORE_IMAGE = "/images/wax-polish-before.png";
const WAX_POLISH_AFTER_IMAGE = "/images/wax-polish-after.png";

const inputCls =
  "w-full bg-brand-raised border border-brand-border text-white placeholder-brand-subtle px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-accent/60 transition-all";

export default function CartPage() {
  const [step, setStep] = useState(0);
  const [showPayModal, setShowPayModal] = useState(false);
  const [moqPopup, setMoqPopup] = useState<{
    productName: string;
    minimum: number;
    current: number;
    remaining: number;
  } | null>(null);

  const [fulfilmentMethod, setFulfilmentMethod] =
    useState<"pickup" | "weighbill">("weighbill");

  const [showReturnPolicy, setShowReturnPolicy] = useState(false);
  const [returnPolicyAccepted, setReturnPolicyAccepted] = useState(false);
  const [notes, setNotes] = useState("");

  // Controls the enlarged Wax Polish advert image.
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Close enlarged image when Escape is pressed.
  useEffect(() => {
    if (!zoomedImage) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoomedImage(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [zoomedImage]);

  const [delivery, setDelivery] = useState({
    fullName: "",
    phoneNumber: "",
    deliveryAddress: "",
    state: "",
    city: "",
    emailAddress: "",
  });

  const qc = useQueryClient();

  const {
    data: fetchedItems,
    isLoading,
  } = useQuery<CartItem[]>({
    queryKey: ["cart-product"],
    queryFn: async () => {
      const res = await apiGetCart();
      const rawItems = res?.cart?.items ?? res?.data ?? [];
      return rawItems as CartItem[];
    },
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartInitialized, setCartInitialized] = useState(false);

  useEffect(() => {
    if (fetchedItems) {
      setCart(fetchedItems);
      setCartInitialized(true);
    }
  }, [fetchedItems]);

  // Identify tool items.
  const isToolItem = (item: CartItem) =>
    item.itemType === "tool" || !!item.tool;

  // Get item ID.
  const getItemId = (item: CartItem) =>
    isToolItem(item)
      ? item.tool?._id || ""
      : item.product?._id || "";

  // Get item name.
  const getItemName = (item: CartItem) =>
    isToolItem(item)
      ? item.tool?.name || "Tool"
      : item.product?.productName || "Paint Product";

  // Check whether a product has a valid active discount.
  const getDiscountPercentage = (item: CartItem): number => {
    if (isToolItem(item) || !item.product) return 0;

    const product = item.product;
    const percentage = Number(product.discountPercentage);

    if (
      product.discountEnabled !== true ||
      !Number.isFinite(percentage) ||
      percentage <= 0 ||
      percentage > 100
    ) {
      return 0;
    }

    return percentage;
  };

  // Get the original item price.
  const getOriginalItemPrice = (item: CartItem) =>
    Number(
      isToolItem(item)
        ? item.tool?.price || 0
        : item.product?.price || 0
    );

  // Get the actual price after discount, when applicable.
  const getItemPrice = (item: CartItem) => {
    const originalPrice = getOriginalItemPrice(item);
    const discountPercentage = getDiscountPercentage(item);

    if (!discountPercentage) return originalPrice;

    const backendDiscountedPrice = Number(
      item.product?.discountedPrice
    );

    if (
      item.product?.discountedPrice !== null &&
      item.product?.discountedPrice !== undefined &&
      Number.isFinite(backendDiscountedPrice) &&
      backendDiscountedPrice >= 0
    ) {
      return backendDiscountedPrice;
    }

    return Math.round(
      (originalPrice * (1 - discountPercentage / 100) +
        Number.EPSILON) *
        100
    ) / 100;
  };

  // Get item image.
  const getItemImage = (item: CartItem) => {
    if (isToolItem(item)) {
      return item.tool?.images?.[0] || "";
    }

    const variant = item.product?.variants?.find(
      (v) => v._id === item.selectedColour
    );

    return (
      variant?.image?.url ||
      item.product?.productImages?.[0] ||
      ""
    );
  };

  // Get selected paint variant.
  const getSelectedVariant = (
    item: CartItem
  ): Variant | undefined => {
    if (isToolItem(item)) return undefined;

    return item.product?.variants?.find(
      (v) => v._id === item.selectedColour
    );
  };

  /*
  |--------------------------------------------------------------------------
  | WAX POLISH PROMOTION
  |--------------------------------------------------------------------------
  | Each qualifying paint product is calculated separately.
  |
  | 1–28 Gravitex buckets = 1 Wax Polish
  | 29–56 Gravitex buckets = 2 Wax Polish
  | 57–84 Gravitex buckets = 3 Wax Polish
  |
  | 1–28 Trowel Paint buckets = 1 Wax Polish
  | 29–56 Trowel Paint buckets = 2 Wax Polish
  | 57–84 Trowel Paint buckets = 3 Wax Polish
  |
  | Recommended quantities are added together.
  |--------------------------------------------------------------------------
  */

  const gravitexBuckets = cart.reduce((total, item) => {
    if (isToolItem(item)) return total;

    const name = getItemName(item).toLowerCase();

    return name.includes("gravitex")
      ? total + item.quantity
      : total;
  }, 0);

  const trowelPaintBuckets = cart.reduce((total, item) => {
    if (isToolItem(item)) return total;

    const name = getItemName(item).toLowerCase();

    return name.includes("trowel paint")
      ? total + item.quantity
      : total;
  }, 0);

  const recommendedWaxPolishQuantity =
    Math.ceil(gravitexBuckets / 28) +
    Math.ceil(trowelPaintBuckets / 28);

  const existingWaxPolishQuantity = cart.reduce(
    (total, item) => {
      if (isToolItem(item)) return total;

      return getItemName(item)
        .toLowerCase()
        .includes("wax polish")
        ? total + item.quantity
        : total;
    },
    0
  );

  const waxPolishQuantityToAdd = Math.max(
    0,
    recommendedWaxPolishQuantity -
      existingWaxPolishQuantity
  );

  // Add the exact Wax Polish product when the customer clicks.
  const waxPolishMutation = useMutation({
    mutationFn: (payload: {
      productId: string;
      quantity: number;
      selectedColour: string;
    }) => apiAddToCart(payload),

    onSuccess: async () => {
      await qc.invalidateQueries({
        queryKey: ["cart-product"],
      });

      toast.success(
        "Wax Polish successfully added to your cart!"
      );
    },

    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to add Wax Polish to your cart."
      );
    },
  });

  const handleAddWaxPolish = () => {
    if (waxPolishQuantityToAdd <= 0) {
      toast.error(
        "You already have the recommended Wax Polish quantity."
      );
      return;
    }

    waxPolishMutation.mutate({
      productId: WAX_POLISH_PRODUCT_ID,
      quantity: waxPolishQuantityToAdd,
      selectedColour: WAX_POLISH_VARIANT_ID,
    });
  };

  // Update quantity.
  const updateQtyMutation = useMutation({
    mutationFn: ({
      itemId,
      itemType,
      quantity,
    }: {
      itemId: string;
      itemType: "product" | "tool";
      quantity: number;
    }) =>
      apiUpdateCartItem(itemId, {
        quantity,
        itemType,
      }),

    onSuccess: (_data, variables) => {
      setCart((prev) =>
        prev.map((item) =>
          getItemId(item) === variables.itemId &&
          (isToolItem(item) ? "tool" : "product") ===
            variables.itemType
            ? { ...item, quantity: variables.quantity }
            : item
        )
      );

      qc.invalidateQueries({
        queryKey: ["cart-product"],
      });

      toast.success("Cart updated!");
    },

    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update cart"
      );
    },
  });

  // Remove item from cart.
  const removeMutation = useMutation({
    mutationFn: ({
      itemId,
      itemType,
    }: {
      itemId: string;
      itemType: "product" | "tool";
    }) => apiRemoveFromCart(itemId, itemType),

    onSuccess: (_data, variables) => {
      setCart((prev) =>
        prev.filter(
          (item) =>
            !(
              getItemId(item) === variables.itemId &&
              (isToolItem(item) ? "tool" : "product") ===
                variables.itemType
            )
        )
      );

      qc.invalidateQueries({
        queryKey: ["cart-product"],
      });

      toast.success("Item removed!");
    },

    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to remove item"
      );
    },
  });

  const handleQtyChange = (
    item: CartItem,
    delta: number
  ) => {
    const nextQty = Math.max(
      1,
      item.quantity + delta
    );

    if (nextQty === item.quantity) return;

    updateQtyMutation.mutate({
      itemId: getItemId(item),
      itemType: isToolItem(item) ? "tool" : "product",
      quantity: nextQty,
    });
  };

  const handleQtyInput = (
    item: CartItem,
    rawValue: string
  ) => {
    const parsed = parseInt(rawValue, 10);

    if (Number.isNaN(parsed) || parsed < 1) return;

    updateQtyMutation.mutate({
      itemId: getItemId(item),
      itemType: isToolItem(item) ? "tool" : "product",
      quantity: parsed,
    });
  };

  // Subtotal uses discounted prices where applicable.
  const subtotal = cart.reduce(
    (acc, item) =>
      acc + getItemPrice(item) * item.quantity,
    0
  );

  // Count paint buckets only.
  const totalBuckets = cart.reduce(
    (acc, item) =>
      acc + (isToolItem(item) ? 0 : item.quantity),
    0
  );

  // Count tools.
  const totalTools = cart.reduce(
    (acc, item) =>
      acc + (isToolItem(item) ? item.quantity : 0),
    0
  );

  // Abuja free delivery for 50 or more paint buckets.
  const isAbuja = delivery.state === ABUJA_STATE;

  const qualifiesForFreeDelivery =
    fulfilmentMethod === "weighbill" &&
    isAbuja &&
    totalBuckets >= FREE_DELIVERY_MINIMUM;

  // Customer pickup attracts no delivery fee.
  const deliveryFee =
    fulfilmentMethod === "pickup"
      ? 0
      : qualifiesForFreeDelivery
        ? 0
        : totalBuckets * DELIVERY_FEE_PER_BUCKET;

  const total = subtotal + deliveryFee;

  const canGoToDelivery = cart.length > 0;

  const canGoToConfirm = Boolean(
    delivery.fullName.trim() &&
      delivery.phoneNumber.trim() &&
      (
        fulfilmentMethod === "pickup" ||
        (
          delivery.deliveryAddress.trim() &&
          delivery.state &&
          delivery.city.trim()
        )
      ) &&
      delivery.emailAddress.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        delivery.emailAddress
      )
  );

  const goNext = () => {
    // Prevent checkout when any MOQ-enabled product is below its minimum.
    if (step === 0) {
      const moqViolation = cart.find((item) => {
        if (
          isToolItem(item) ||
          !item.product ||
          item.product.moqEnabled !== true
        ) return false;

        const productId = item.product._id;
        const minimum = Math.max(
          1,
          Math.floor(Number(item.product.minimumOrderQuantity || 1))
        );

        const combinedQuantity = cart.reduce((total, cartItem) => {
          if (
            isToolItem(cartItem) ||
            cartItem.product?._id !== productId
          ) return total;

          return total + Number(cartItem.quantity || 0);
        }, 0);

        return combinedQuantity < minimum;
      });

      if (moqViolation?.product) {
        const productId = moqViolation.product._id;
        const minimum = Math.max(
          1,
          Math.floor(Number(moqViolation.product.minimumOrderQuantity || 1))
        );

        const combinedQuantity = cart.reduce((total, cartItem) => {
          if (
            isToolItem(cartItem) ||
            cartItem.product?._id !== productId
          ) return total;

          return total + Number(cartItem.quantity || 0);
        }, 0);

        setMoqPopup({
          productName: moqViolation.product.productName,
          minimum,
          current: combinedQuantity,
          remaining: minimum - combinedQuantity,
        });

        return;
      }
    }

    if (step === 0 && !canGoToDelivery) {
      toast.error("Your cart is empty");
      return;
    }

    if (step === 1 && !canGoToConfirm) {
      toast.error("Please fill in all required fields");
      return;
    }

    setStep((s) =>
      Math.min(s + 1, STEPS.length - 1)
    );
  };

  const goBack = () => {
    setStep((s) => Math.max(s - 1, 0));
  };

  return (
    <main className="bg-brand-black min-h-screen">
      <Navbar />

      {/* Header */}
      <section className="pt-32 pb-8 px-4 sm:px-6 lg:px-8 border-b border-brand-border/40">
        <div className="max-w-5xl mx-auto">
          <p className="text-brand-accent text-xs font-semibold tracking-[0.2em] uppercase mb-2">
            Checkout
          </p>

          <h1 className="font-display text-4xl font-bold text-white">
            Your Cart
          </h1>
        </div>
      </section>

      {/* Stepper */}
      <section className="px-4 sm:px-6 lg:px-8 pt-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center">
            {STEPS.map((label, i) => (
              <div
                key={label}
                className="flex items-center flex-1 last:flex-none"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                    ${
                      i < step
                        ? "bg-brand-accent text-brand-black"
                        : i === step
                        ? "bg-brand-accent text-brand-black ring-4 ring-brand-accent-muted"
                        : "bg-brand-raised border border-brand-border text-brand-mid"
                    }`}
                  >
                    {i < step ? (
                      <CheckCircle size={15} />
                    ) : (
                      i + 1
                    )}
                  </div>

                  <span
                    className={`text-sm font-medium hidden sm:inline ${
                      i <= step
                        ? "text-white"
                        : "text-brand-mid"
                    }`}
                  >
                    {label}
                  </span>
                </div>

                {i < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-px mx-3 transition-colors ${
                      i < step
                        ? "bg-brand-accent"
                        : "bg-brand-border"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-3 gap-8">

          {/* Main Panel */}
          <div className="lg:col-span-2 bg-brand-card border border-brand-border rounded-2xl p-6 lg:p-8">

            {/* STEP 0 - Cart */}
            {step === 0 && (
              <div className="flex flex-col gap-5">
                <h2 className="font-display text-xl font-bold text-white">
                  Review Your Items
                </h2>

                {isLoading || !cartInitialized ? (
                  <div className="py-16 flex justify-center">
                    <Loader
                      size={26}
                      className="animate-spin text-brand-accent"
                    />
                  </div>
                ) : cart.length === 0 ? (
                  <div className="py-16 text-center flex flex-col items-center gap-3">
                    <Package
                      size={40}
                      className="text-brand-border"
                    />

                    <p className="text-brand-mid text-sm">
                      Your cart is empty
                    </p>

                    <a
                      href="/shop"
                      className="text-brand-accent text-sm underline underline-offset-4"
                    >
                      Browse the shop
                    </a>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {cart.map((item, index) => {
                      const toolItem = isToolItem(item);
                      const itemId = getItemId(item);
                      const itemType = toolItem
                        ? "tool"
                        : "product";

                      const itemName = getItemName(item);
                      const itemPrice = getItemPrice(item);
                      const originalPrice = getOriginalItemPrice(item);
                      const discountPercentage = getDiscountPercentage(item);
                      const itemImage = getItemImage(item);

                      const selectedVariant =
                        getSelectedVariant(item);

                      // Combine quantities across all colours of this product.
                      const productMoqEnabled =
                        !toolItem && item.product?.moqEnabled === true;

                      const productMoqMinimum = Math.max(
                        1,
                        Math.floor(Number(item.product?.minimumOrderQuantity || 1))
                      );

                      const productMoqQuantity = productMoqEnabled
                        ? cart.reduce((total, cartItem) => {
                            if (
                              isToolItem(cartItem) ||
                              cartItem.product?._id !== item.product?._id
                            ) return total;
                            return total + Number(cartItem.quantity || 0);
                          }, 0)
                        : 0;

                      const productMoqRemaining =
                        productMoqMinimum - productMoqQuantity;

                      const isUpdating =
                        updateQtyMutation.isPending &&
                        updateQtyMutation.variables?.itemId === itemId &&
                        updateQtyMutation.variables?.itemType === itemType;

                      const isRemoving =
                        removeMutation.isPending &&
                        removeMutation.variables?.itemId === itemId &&
                        removeMutation.variables?.itemType === itemType;

                      return (
                        <div
                          key={`${itemType}-${itemId}-${item.selectedColour || ""}-${index}`}
                          className="flex flex-col sm:flex-row gap-4 bg-brand-raised border border-brand-border rounded-xl p-4"
                        >
                          {/* Image */}
                          <div className="w-full sm:w-24 h-24 rounded-xl overflow-hidden bg-brand-card border border-brand-border flex-shrink-0">
                            {itemImage ? (
                              <img
                                src={itemImage}
                                alt={itemName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-brand-mid">
                                {toolItem ? (
                                  <Wrench size={28} />
                                ) : (
                                  <Package size={28} />
                                )}
                              </div>
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex-1 flex flex-col gap-3">
                            <div className="flex justify-between items-start gap-3">
                              <div>
                                <h3 className="text-white font-semibold text-base">
                                  {itemName}
                                </h3>

                                <p className="text-brand-mid text-xs mt-1">
                                  {toolItem
                                    ? "Professional Tool"
                                    : item.product?.productCategory}
                                </p>

                                {toolItem ? (
                                  <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-accent">
                                    <Wrench size={11} />
                                    Tool
                                  </span>
                                ) : (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <span className="px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-accent">
                                      {selectedVariant?.colourName ??
                                        "Unknown Colour"}
                                    </span>

                                    <span className="px-2 py-1 rounded-full bg-brand-card border border-brand-border text-xs text-brand-mid">
                                      {selectedVariant?.colourCode ?? ""}
                                    </span>
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                disabled={isRemoving}
                                onClick={() =>
                                  removeMutation.mutate({
                                    itemId,
                                    itemType,
                                  })
                                }
                                className="text-brand-subtle hover:text-red-400 transition-colors disabled:opacity-50"
                              >
                                {isRemoving ? (
                                  <Loader
                                    size={16}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={16} />
                                )}
                              </button>
                            </div>

                            {/* Quantity */}
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-brand-mid">
                                Quantity
                              </span>

                              <div className="flex items-center bg-brand-card border border-brand-border rounded-md">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQtyChange(item, -1)
                                  }
                                  disabled={isUpdating}
                                  className="p-2 text-white disabled:opacity-40"
                                >
                                  <Minus size={12} />
                                </button>

                                <input
                                  type="number"
                                  min={1}
                                  value={item.quantity}
                                  disabled={isUpdating}
                                  onChange={(e) =>
                                    handleQtyInput(
                                      item,
                                      e.target.value
                                    )
                                  }
                                  className="bg-transparent text-white text-center w-12 outline-none"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQtyChange(item, 1)
                                  }
                                  disabled={isUpdating}
                                  className="p-2 text-white disabled:opacity-40"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>

                              {isUpdating && (
                                <Loader
                                  size={12}
                                  className="animate-spin text-brand-accent"
                                />
                              )}
                            </div>

                            {/* PRODUCT MOQ NOTICE */}
                            {productMoqEnabled && (
                              <div className={`rounded-lg border px-3 py-2 text-xs ${
                                productMoqRemaining > 0
                                  ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                                  : "border-green-500/30 bg-green-500/10 text-green-400"
                              }`}>
                                <p className="font-semibold">
                                  Minimum order: {productMoqMinimum} buckets
                                </p>
                                <p className="mt-1">
                                  Current combined quantity: {productMoqQuantity} buckets
                                </p>
                                {productMoqRemaining > 0 ? (
                                  <p className="mt-1">
                                    Add {productMoqRemaining} more bucket(s) to continue to checkout.
                                  </p>
                                ) : (
                                  <p className="mt-1">Minimum order quantity met.</p>
                                )}
                              </div>
                            )}
                            {/* Price */}
                            <div className="flex items-center justify-between pt-2 border-t border-brand-border">
                              <div>
                                <p className="text-brand-mid text-xs">
                                  Unit Price
                                </p>

                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                  {discountPercentage > 0 && (
                                    <span className="text-brand-mid text-xs line-through">
                                      {formatCurrency(originalPrice)}
                                    </span>
                                  )}

                                  <p className="text-white font-medium">
                                    {formatCurrency(itemPrice)}
                                  </p>

                                  {discountPercentage > 0 && (
                                    <span className="inline-flex items-center rounded-full bg-green-500/15 border border-green-500/30 px-2 py-0.5 text-[10px] font-bold text-green-400">
                                      {discountPercentage}% OFF
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="text-right">
                                <p className="text-brand-mid text-xs">
                                  Total
                                </p>

                                <p className="text-brand-accent font-bold text-lg">
                                  {formatCurrency(
                                    itemPrice * item.quantity
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* WAX POLISH ADVERT */}
                    {recommendedWaxPolishQuantity > 0 &&
                      waxPolishQuantityToAdd > 0 && (
                        <div className="mt-5 overflow-hidden rounded-2xl border border-brand-accent/30 bg-brand-raised">
                          <div className="p-5 sm:p-6">
                            <p className="text-brand-accent text-xs font-bold uppercase tracking-[0.18em] mb-2">
                              Recommended for your project
                            </p>

                            <h3 className="text-white text-xl sm:text-2xl font-bold mb-2">
                              Give Your Paintwork a Better Finish with Wax Polish
                            </h3>

                            <p className="text-brand-mid text-sm leading-relaxed mb-5">
                              Complete your painting project with Fortishield
                              Wax Polish. It helps give your Gravitex and
                              Marble Trowel Paint a richer, glossy finish
                              while adding an extra layer of protection.
                            </p>

                            {/* MAIN WAX POLISH PRODUCT IMAGE */}
                            <div className="mb-4">
                              <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
                                <img
                                  src={WAX_POLISH_PRODUCT_IMAGE}
                                  alt="Fortishield Wax Polish product bucket"
                                  onClick={() =>
                                    setZoomedImage(
                                      WAX_POLISH_PRODUCT_IMAGE
                                    )
                                  }
                                  className="w-full h-56 sm:h-72 object-contain cursor-zoom-in hover:opacity-90 transition"
                                />
                              </div>

                              <p className="text-center text-brand-mid text-xs font-semibold mt-2">
                                FORTISHIELD WAX POLISH
                              </p>
                            </div>

                            {/* BEFORE AND AFTER IMAGES */}
                            <div className="grid grid-cols-2 gap-3 mb-5">
                              <div>
                                <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
                                  <img
                                    src={WAX_POLISH_BEFORE_IMAGE}
                                    alt="Surface before Wax Polish"
                                    onClick={() =>
                                      setZoomedImage(
                                        WAX_POLISH_BEFORE_IMAGE
                                      )
                                    }
                                    className="w-full h-36 sm:h-48 object-cover cursor-zoom-in hover:opacity-90 transition"
                                  />
                                </div>

                                <p className="text-center text-brand-mid text-xs font-semibold mt-2">
                                  BEFORE
                                </p>
                              </div>

                              <div>
                                <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
                                  <img
                                    src={WAX_POLISH_AFTER_IMAGE}
                                    alt="Surface after Wax Polish"
                                    onClick={() =>
                                      setZoomedImage(
                                        WAX_POLISH_AFTER_IMAGE
                                      )
                                    }
                                    className="w-full h-36 sm:h-48 object-cover cursor-zoom-in hover:opacity-90 transition"
                                  />
                                </div>

                                <p className="text-center text-brand-accent text-xs font-semibold mt-2">
                                  AFTER
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                              <div>
                                <p className="text-white font-semibold">
                                  Recommended quantity:{" "}
                                  {recommendedWaxPolishQuantity} Wax Polish
                                </p>

                                {existingWaxPolishQuantity > 0 && (
                                  <p className="text-brand-mid text-xs mt-1">
                                    Already in your cart:{" "}
                                    {existingWaxPolishQuantity}
                                  </p>
                                )}

                                <p className="text-brand-mid text-xs mt-1">
                                  Additional quantity to add:{" "}
                                  {waxPolishQuantityToAdd}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={handleAddWaxPolish}
                                disabled={waxPolishMutation.isPending}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-bold text-brand-black transition-all hover:bg-brand-accent-lt disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {waxPolishMutation.isPending ? (
                                  <>
                                    <Loader
                                      size={16}
                                      className="animate-spin"
                                    />
                                    Please wait...
                                  </>
                                ) : (
                                  <>
                                    I'm Interested – Add Wax Polish
                                    <ArrowRight size={16} />
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>
            )}

            {/* STEP 1 - Delivery / Pickup */}
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-brand-accent-muted border border-brand-accent/20 flex items-center justify-center">
                    <MapPin
                      size={16}
                      className="text-brand-accent"
                    />
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Order Fulfilment Details
                    </h2>

                    <p className="text-brand-mid text-xs mt-0.5">
                      Choose how you would like to receive your order.
                    </p>
                  </div>
                </div>

                {/* FULFILMENT METHOD */}
                <div className="flex flex-col gap-3">
                  <label className="text-brand-lt-gray text-sm font-semibold">
                    How would you like to receive your order? *
                  </label>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFulfilmentMethod("pickup")}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        fulfilmentMethod === "pickup"
                          ? "border-brand-accent bg-brand-accent/10 ring-1 ring-brand-accent"
                          : "border-brand-border bg-brand-raised hover:border-brand-accent/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-semibold">
                          Customer Pickup
                        </span>

                        {fulfilmentMethod === "pickup" && (
                          <span className="text-brand-accent text-xs font-bold">
                            SELECTED
                          </span>
                        )}
                      </div>

                      <p className="text-brand-mid text-xs leading-relaxed">
                        Place your order online and collect it from our company
                        outlet after Paintdomain confirms that it is ready.
                      </p>

                      <p className="text-green-500 font-bold text-sm mt-3">
                        No Logistics Fee
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFulfilmentMethod("weighbill")}
                      className={`rounded-xl border p-4 text-left transition-all ${
                        fulfilmentMethod === "weighbill"
                          ? "border-brand-accent bg-brand-accent/10 ring-1 ring-brand-accent"
                          : "border-brand-border bg-brand-raised hover:border-brand-accent/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-semibold">
                          Weighbill Delivery
                        </span>

                        {fulfilmentMethod === "weighbill" && (
                          <span className="text-brand-accent text-xs font-bold">
                            SELECTED
                          </span>
                        )}
                      </div>

                      <p className="text-brand-mid text-xs leading-relaxed">
                        Have your order sent to your preferred delivery location
                        through our weighbill delivery process.
                      </p>

                      <p className="text-brand-accent font-bold text-sm mt-3">
                        Delivery Fee Applies
                      </p>
                    </button>
                  </div>
                </div>

                {/* Full Name + Phone */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-brand-lt-gray text-xs font-medium">
                      Full Name *
                    </label>

                    <input
                      value={delivery.fullName}
                      onChange={(e) =>
                        setDelivery((p) => ({
                          ...p,
                          fullName: e.target.value,
                        }))
                      }
                      placeholder="John Doe"
                      className={inputCls}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-brand-lt-gray text-xs font-medium">
                      Phone Number *
                    </label>

                    <input
                      type="tel"
                      value={delivery.phoneNumber}
                      onChange={(e) =>
                        setDelivery((p) => ({
                          ...p,
                          phoneNumber: e.target.value,
                        }))
                      }
                      placeholder="08012345678"
                      className={inputCls}
                    />
                  </div>
                </div>

                {/* DELIVERY ADDRESS FIELDS - ONLY FOR WEIGHBILL */}
                {fulfilmentMethod === "weighbill" && (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-brand-lt-gray text-xs font-medium">
                        Delivery Address *
                      </label>

                      <input
                        value={delivery.deliveryAddress}
                        onChange={(e) =>
                          setDelivery((p) => ({
                            ...p,
                            deliveryAddress: e.target.value,
                          }))
                        }
                        placeholder="House number, street name, area"
                        className={inputCls}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-brand-lt-gray text-xs font-medium">
                          State *
                        </label>

                        <select
                          value={delivery.state}
                          onChange={(e) =>
                            setDelivery((p) => ({
                              ...p,
                              state: e.target.value,
                            }))
                          }
                          className={`${inputCls} cursor-pointer`}
                        >
                          <option value="">Select state</option>

                          {NIGERIA_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-brand-lt-gray text-xs font-medium">
                          City *
                        </label>

                        <input
                          value={delivery.city}
                          onChange={(e) =>
                            setDelivery((p) => ({
                              ...p,
                              city: e.target.value,
                            }))
                          }
                          placeholder="e.g. Lekki, Wuse II..."
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* EMAIL */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-brand-lt-gray text-xs font-medium">
                    Email Address *
                  </label>

                  <div className="relative">
                    <Mail
                      size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-subtle"
                    />

                    <input
                      type="email"
                      value={delivery.emailAddress}
                      onChange={(e) =>
                        setDelivery((p) => ({
                          ...p,
                          emailAddress: e.target.value,
                        }))
                      }
                      placeholder="you@example.com"
                      className={`${inputCls} pl-9`}
                    />
                  </div>
                </div>

                {/* ORDER NOTES */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-brand-lt-gray text-xs font-medium">
                    Order Notes (optional)
                  </label>

                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Special instructions or information about your order..."
                    className={`${inputCls} resize-none`}
                  />
                </div>

                {fulfilmentMethod === "pickup" && (
                  <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
                    <p className="text-green-400 font-semibold text-sm mb-1">
                      Customer Pickup Selected
                    </p>

                    <p className="text-brand-lt-gray text-xs leading-relaxed">
                      You will not be charged a logistics fee. After your order
                      is confirmed and prepared, Paintdomain will notify you
                      when it is ready for collection at the company outlet.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2 - Confirm */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <h2 className="font-display text-xl font-bold text-white">
                  Confirm Your Order
                </h2>

                {/* Items */}
                <div>
                  <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
                    Items
                  </p>

                  <div className="flex flex-col gap-2">
                    {cart.map((item, index) => {
                      const toolItem = isToolItem(item);
                      const itemName = getItemName(item);
                      const itemPrice = getItemPrice(item);
                      const originalPrice = getOriginalItemPrice(item);
                      const discountPercentage = getDiscountPercentage(item);
                      const itemImage = getItemImage(item);
                      const selectedVariant =
                        getSelectedVariant(item);

                      // Combine quantities across all colours of this product.
                      const productMoqEnabled =
                        !toolItem && item.product?.moqEnabled === true;

                      const productMoqMinimum = Math.max(
                        1,
                        Math.floor(Number(item.product?.minimumOrderQuantity || 1))
                      );

                      const productMoqQuantity = productMoqEnabled
                        ? cart.reduce((total, cartItem) => {
                            if (
                              isToolItem(cartItem) ||
                              cartItem.product?._id !== item.product?._id
                            ) return total;
                            return total + Number(cartItem.quantity || 0);
                          }, 0)
                        : 0;

                      const productMoqRemaining =
                        productMoqMinimum - productMoqQuantity;

                      return (
                        <div
                          key={`${getItemId(item)}-${index}`}
                          className="flex items-center justify-between bg-brand-raised border border-brand-border rounded-lg px-4 py-3 text-sm gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-lg overflow-hidden border border-brand-border bg-brand-card flex-shrink-0">
                              {itemImage ? (
                                <img
                                  src={itemImage}
                                  alt={itemName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-brand-mid">
                                  {toolItem ? (
                                    <Wrench size={18} />
                                  ) : (
                                    <Package size={18} />
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="text-white font-medium truncate">
                                {itemName}
                              </p>

                              <p className="text-brand-mid text-xs">
                                {toolItem
                                  ? "Tool"
                                  : selectedVariant?.colourName ??
                                    "Unknown Colour"}
                              </p>

                              <p className="text-brand-subtle text-[11px]">
                                Qty: {item.quantity}
                              </p>

                              {discountPercentage > 0 && (
                                <span className="inline-flex mt-1 rounded-full bg-green-500/15 border border-green-500/30 px-2 py-0.5 text-[10px] font-bold text-green-400">
                                  {discountPercentage}% OFF
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            {discountPercentage > 0 && (
                              <p className="text-brand-mid text-xs line-through">
                                {formatCurrency(
                                  originalPrice * item.quantity
                                )}
                              </p>
                            )}

                            <span className="text-brand-accent font-semibold">
                              {formatCurrency(
                                itemPrice * item.quantity
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* FULFILMENT DETAILS */}
                <div>
                  <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
                    Order Fulfilment
                  </p>

                  <div className="bg-brand-raised border border-brand-border rounded-lg p-4 text-sm flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-brand-mid text-xs">
                        Fulfilment Method
                      </span>

                      <span className="text-white font-semibold">
                        {fulfilmentMethod === "pickup"
                          ? "Customer Pickup"
                          : "Weighbill Delivery"}
                      </span>
                    </div>

                    <div className="border-t border-brand-border pt-2">
                      <p className="text-white font-medium">
                        {delivery.fullName}
                      </p>

                      <p className="text-brand-mid text-xs mt-1">
                        {delivery.phoneNumber} ·{" "}
                        {delivery.emailAddress}
                      </p>
                    </div>

                    {fulfilmentMethod === "pickup" ? (
                      <div className="mt-2 rounded-lg border border-green-500/30 bg-green-500/10 p-3">
                        <p className="text-green-400 font-semibold text-sm">
                          Collect from Paintdomain Outlet
                        </p>

                        <p className="text-brand-lt-gray text-xs mt-1 leading-relaxed">
                          Your order will be prepared for collection. Please
                          wait for Paintdomain to confirm that your order is
                          ready before coming to the outlet.
                        </p>

                        <p className="text-green-400 text-xs font-bold mt-2">
                          No logistics fee will be charged.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-1">
                        <p className="text-brand-mid text-xs">
                          {delivery.deliveryAddress}
                        </p>

                        <p className="text-brand-mid text-xs">
                          {delivery.city}, {delivery.state}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Price Summary */}
                <div className="bg-brand-raised border border-brand-border rounded-lg p-4 flex flex-col gap-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-mid">
                      Products & Tools Subtotal
                    </span>

                    <span className="text-white">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-brand-mid">
                      Paint Buckets
                    </span>

                    <span className="text-white">
                      {totalBuckets}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-brand-mid">
                      Tools
                    </span>

                    <span className="text-white">
                      {totalTools}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-brand-mid">
                      {fulfilmentMethod === "pickup"
                        ? "Logistics Fee"
                        : "Delivery Fee"}
                    </span>

                    <span className="text-white">
                      {fulfilmentMethod === "pickup" ||
                      qualifiesForFreeDelivery ? (
                        <span className="text-green-500 font-bold">
                          FREE
                        </span>
                      ) : (
                        formatCurrency(deliveryFee)
                      )}
                    </span>
                  </div>

                  {fulfilmentMethod === "pickup" && (
                    <p className="text-green-500 text-xs">
                      Customer pickup selected. No logistics fee applies.
                    </p>
                  )}

                  {fulfilmentMethod === "weighbill" &&
                    qualifiesForFreeDelivery && (
                      <p className="text-green-500 text-xs">
                        Your order qualifies for free delivery in Abuja.
                      </p>
                    )}

                  <div className="flex justify-between border-t border-brand-border pt-2 mt-1">
                    <span className="text-white font-semibold">
                      Total Amount
                    </span>

                    <span className="text-brand-accent font-bold">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>

                {notes && (
                  <div>
                    <p className="text-brand-accent text-xs font-semibold uppercase tracking-wider mb-3">
                      Notes
                    </p>

                    <div className="bg-brand-raised border border-brand-border rounded-lg p-4 text-sm text-brand-lt-gray">
                      {notes}
                    </div>
                  </div>
                )}

                {/* REQUIRED RETURN / REFUND POLICY ACCEPTANCE */}
                <div className="mt-2 rounded-2xl border-2 border-brand-accent/60 bg-brand-raised p-5 sm:p-6 shadow-lg shadow-black/20">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <p className="text-white font-bold text-base sm:text-lg">
                      Before You Pay: Return &amp; Refund Policy
                    </p>

                    <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Required
                    </span>
                  </div>

                  <p className="text-brand-lt-gray text-sm leading-relaxed mb-4">
                    Please review Paintdomain&apos;s Return, Refund, Exchange and
                    Order Cancellation Policy. You must tick the checkbox below
                    before the Pay Now button becomes available.
                  </p>

                  <label className="flex items-start gap-3 rounded-xl border border-brand-border bg-brand-card p-4 cursor-pointer hover:border-brand-accent/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={returnPolicyAccepted}
                      onChange={(e) => setReturnPolicyAccepted(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-brand-accent cursor-pointer"
                      aria-label="Accept Paintdomain Return, Refund, Exchange and Order Cancellation Policy"
                    />

                    <span className="text-sm sm:text-base text-white font-medium leading-relaxed">
                      I have read, understood and agree to Paintdomain&apos;s
                      Return, Refund, Exchange and Order Cancellation Policy.
                    </span>
                  </label>

                  <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="text-brand-mid">
                      Want to read the terms first?
                    </span>

                    <button
                      type="button"
                      onClick={() => setShowReturnPolicy(true)}
                      className="inline-flex items-center gap-1.5 font-bold text-brand-accent underline underline-offset-4 hover:text-brand-accent-lt"
                    >
                      Click here to read the full policy
                      <ArrowRight size={14} />
                    </button>
                  </div>

                  {!returnPolicyAccepted && (
                    <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs sm:text-sm text-amber-300">
                      Please tick the checkbox above to enable the Pay Now button.
                    </p>
                  )}

                  {returnPolicyAccepted && (
                    <p className="mt-3 flex items-center gap-2 text-xs sm:text-sm text-green-400">
                      <span aria-hidden="true">✓</span>
                      Policy accepted. You can now proceed to payment.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-brand-border/50">
              <button
                type="button"
                onClick={goBack}
                disabled={step === 0}
                className="flex items-center gap-2 text-brand-mid hover:text-white text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors px-4 py-2.5 rounded-lg border border-brand-border hover:border-brand-border-lt"
              >
                <ArrowLeft size={14} />
                Back
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="flex items-center gap-2 bg-brand-accent text-brand-black font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-accent-lt transition-all text-sm"
                >
                  Continue
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!returnPolicyAccepted) {
                      toast.error(
                        "Please accept the Return and Refund Policy before payment."
                      );
                      return;
                    }

                    setShowPayModal(true);
                  }}
                  disabled={!canGoToConfirm || !returnPolicyAccepted}
                  className="flex items-center gap-2 bg-brand-accent text-brand-black font-semibold px-6 py-2.5 rounded-lg hover:bg-brand-accent-lt transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Pay Now
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 h-fit flex flex-col gap-5">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <ShoppingCart
                size={18}
                className="text-brand-accent"
              />
              Order Summary
            </h2>

            <div className="flex flex-col gap-3 border-b border-brand-border/60 pb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-brand-mid">
                  Products & Tools
                </span>

                <span className="text-white font-medium">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-brand-mid">
                  Paint Buckets
                </span>

                <span className="text-white font-medium">
                  {totalBuckets}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-brand-mid">
                  Delivery Fee
                </span>

                <span className="text-white font-medium">
                  {fulfilmentMethod === "pickup" ||
                  qualifiesForFreeDelivery ? (
                    <span className="text-green-500 font-bold">
                      FREE
                    </span>
                  ) : (
                    formatCurrency(deliveryFee)
                  )}
                </span>
              </div>

              {fulfilmentMethod === "pickup" && (
                <p className="text-green-500 text-xs">
                  Customer pickup selected. No logistics fee.
                </p>
              )}

              {fulfilmentMethod === "weighbill" &&
                qualifiesForFreeDelivery && (
                  <p className="text-green-500 text-xs">
                    Abuja free delivery applied.
                  </p>
                )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-white text-sm font-semibold">
                Total Amount
              </span>

              <span className="text-brand-accent font-bold text-xl font-display">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* RETURN / REFUND POLICY MODAL */}
      {showReturnPolicy && (
        <div
          className="fixed inset-0 z-[90] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="return-policy-title"
          onClick={() => setShowReturnPolicy(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-brand-border">
              <div>
                <p className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.2em] mb-1">
                  PAINTDOMAIN
                </p>

                <h2 id="return-policy-title" className="text-white text-lg sm:text-xl font-bold">
                  Return, Refund, Exchange &amp; Order Cancellation Policy
                </h2>

                <p className="text-brand-mid text-xs mt-1">
                  Please read these terms before proceeding with payment.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowReturnPolicy(false)}
                className="shrink-0 w-9 h-9 rounded-lg border border-brand-border text-brand-mid hover:text-white hover:bg-brand-raised"
                aria-label="Close policy"
              >
                ×
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6 space-y-5 text-sm text-brand-lt-gray leading-relaxed">
              <p>
                At Paintdomain, we are committed to providing quality paints,
                painting materials, tools and related products, alongside a
                reliable shopping experience. This policy explains the
                conditions under which return, refund, exchange and order
                cancellation requests may be considered.
              </p>

              <section>
                <h3 className="text-white font-semibold mb-2">1. Order Confirmation and Acceptance</h3>
                <p>
                  Customers are responsible for reviewing product names,
                  quantities, colours, sizes, specifications, prices and
                  delivery details before payment. Once payment is completed,
                  the order will be processed in accordance with Paintdomain&apos;s
                  fulfilment procedures. Please contact Paintdomain immediately
                  if you notice an error before dispatch. Orders may be reviewed
                  where there are payment, stock availability or fulfilment
                  concerns.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">2. Return Policy</h3>
                <p>
                  Eligible change-of-mind return requests must be submitted
                  within seven (7) calendar days of receiving the product. To
                  qualify, the product must be unused, unopened, in its original
                  packaging and condition, without damage, alteration or signs
                  of use, and include all supplied accessories and components.
                  Proof of purchase or a valid order reference is required.
                </p>

                <p className="mt-2">
                  Opened, used, partially used, mixed, tinted or specially
                  prepared paint products are not eligible for change-of-mind
                  returns. Products damaged through customer handling, storage,
                  misuse or negligence do not qualify for change-of-mind returns.
                  All returns require approval before the product is sent back.
                  Paintdomain may inspect returned products before approving a
                  return, exchange or refund.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">3. Damaged, Defective or Incorrect Products</h3>
                <p>
                  Customers should notify Paintdomain as soon as possible,
                  preferably within forty-eight (48) hours of delivery, if a
                  product is damaged, defective or incorrect. Customers may be
                  asked to provide an order reference, clear photographs or
                  videos, a description of the issue and other reasonable
                  information needed to assess the complaint.
                </p>

                <p className="mt-2">
                  Where Paintdomain confirms that a product was damaged before
                  delivery, defective or supplied incorrectly due to
                  Paintdomain&apos;s error, the customer may qualify for a
                  replacement, exchange for the correct product where available,
                  or refund where replacement or exchange is unavailable or
                  otherwise appropriate. Paintdomain will bear reasonable
                  return or replacement delivery costs where the issue is
                  attributable to Paintdomain. Customers should retain the
                  affected product and packaging until instructions are
                  provided.
                </p>

                <p className="mt-2">
                  The 48-hour period helps Paintdomain investigate delivery
                  issues promptly. It does not remove consumer rights relating
                  to defects or issues that could not reasonably have been
                  discovered within that period.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">4. Refund Policy</h3>
                <p>
                  Refunds may be considered for approved returns, incorrect or
                  defective products where a refund is the appropriate
                  resolution, paid orders Paintdomain cannot fulfil, eligible
                  cancellations, or where required by applicable law. Approved
                  refunds will generally be made through the original payment
                  method where supported.
                </p>

                <p className="mt-2">
                  Refund processing may take approximately seven (7) to fourteen
                  (14) business days after approval, depending on the payment
                  provider and the customer&apos;s financial institution. Delivery
                  charges are generally non-refundable for change-of-mind
                  returns. Where a refund results from an error attributable to
                  Paintdomain, delivery charges paid for the affected order will
                  be considered for reimbursement. Partial refunds will be
                  limited to the eligible item or affected portion of the order,
                  including any applicable delivery adjustment. Customers will
                  be notified when a refund has been approved and processed.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">5. Product Exchanges</h3>
                <p>
                  Exchanges are subject to approval and product availability.
                  They may be considered for incorrect, damaged or defective
                  products, or eligible unopened and unused products. Requests
                  to exchange paint for a different colour or specification will
                  only be considered where the paint remains unopened, unused
                  and in its original condition. Opened, mixed, tinted or
                  specially prepared paint cannot be exchanged simply because
                  the customer changes their mind.
                </p>

                <p className="mt-2">
                  Where an exchange involves a price difference, the customer
                  may be required to pay the outstanding balance. If the
                  replacement costs less, the difference may be refunded or
                  otherwise settled as agreed with Paintdomain.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">6. Order Cancellation</h3>
                <p>
                  Customers should contact Paintdomain as soon as possible to
                  request cancellation. Requests received before an order has
                  been processed, prepared or dispatched may be considered for
                  cancellation and refund. Once an order has been processed,
                  prepared, dispatched or handed over for delivery, cancellation
                  may no longer be possible.
                </p>

                <p className="mt-2">
                  Made-to-order, mixed, tinted or specially prepared products
                  may not qualify for cancellation once preparation or
                  production has commenced, except where required by law or
                  agreed otherwise by Paintdomain. If Paintdomain cancels a paid
                  order because it cannot fulfil it, the customer will be
                  entitled to an appropriate refund.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">7. Non-Returnable and Non-Exchangeable Products</h3>
                <p>
                  Unless required by law or approved by Paintdomain, change-of-
                  mind returns and exchanges do not apply to opened or partially
                  used paint, mixed, tinted or specially prepared paint,
                  products prepared specifically to a customer&apos;s requirements,
                  products damaged through customer misuse, negligence or
                  improper storage, products returned without original packaging
                  or essential components where this affects resale condition,
                  or products showing signs of use or alteration.
                </p>

                <p className="mt-2">
                  These exclusions do not prevent a valid claim where a product
                  is defective, incorrectly supplied or otherwise covered by
                  applicable consumer protection rights.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">8. Delivery and Return Shipping</h3>
                <p>
                  Customers must follow Paintdomain&apos;s instructions when
                  returning an approved product and must not send products to an
                  address without first receiving return instructions. For
                  approved change-of-mind returns, the customer will generally
                  bear the return shipping cost. Where a return is necessary
                  because Paintdomain supplied an incorrect, damaged or
                  defective product, Paintdomain will bear reasonable return or
                  replacement delivery costs. Returned products must be packaged
                  properly to prevent further damage during transportation.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">9. How to Request a Return, Refund or Exchange</h3>
                <p>
                  Contact Paintdomain through its official customer support
                  channels and provide your full name, order number or
                  transaction reference, product name and quantity, reason for
                  the request, and relevant photographs or videos where
                  applicable. Paintdomain will review the request and
                  communicate the next steps. Do not send products back before
                  receiving return instructions.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">10. Consumer Rights</h3>
                <p>
                  Paintdomain reserves the right to assess each request based on
                  the circumstances and this policy. Nothing in this policy is
                  intended to exclude, restrict or override consumer rights or
                  legal protections available under applicable laws and
                  regulations in Nigeria. Where any provision conflicts with
                  applicable consumer protection law, the relevant legal
                  requirements will prevail.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">11. Policy Updates</h3>
                <p>
                  Paintdomain may review and update this policy to reflect
                  changes in its operations, products, services or applicable
                  legal requirements. Updated policies will be published on the
                  Paintdomain website with their effective date. The policy
                  presented to the customer at checkout will form the basis of
                  the customer&apos;s acceptance, subject to applicable law.
                </p>
              </section>

              <section>
                <h3 className="text-white font-semibold mb-2">12. Customer Acknowledgement and Consent</h3>
                <p>
                  By ticking the acceptance checkbox before proceeding to
                  payment, the customer confirms that they have read and
                  understood this policy; understand the conditions for returns,
                  exchanges and refunds; understand that opened, used, mixed,
                  tinted or specially prepared paint is generally not eligible
                  for change-of-mind returns; have reviewed their order details;
                  and agree to proceed with payment subject to these terms.
                  Acceptance does not remove consumer rights protected by
                  applicable law.
                </p>
              </section>

              <p className="border-t border-brand-border pt-4 text-brand-accent font-semibold">
                PAINTDOMAIN — Quality Products. Reliable Service. Customer Satisfaction.
              </p>
            </div>

            <div className="p-4 sm:px-6 border-t border-brand-border flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowReturnPolicy(false)}
                className="px-4 py-2.5 rounded-lg border border-brand-border text-brand-mid hover:text-white text-sm font-medium"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => setShowReturnPolicy(false)}
                className="px-5 py-2.5 rounded-lg bg-brand-accent text-brand-black hover:bg-brand-accent-lt text-sm font-bold"
              >
                Back to Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOQ Warning Popup */}
      {moqPopup && (
        <div
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="moq-popup-title"
          onClick={() => setMoqPopup(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-brand-border bg-brand-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Package size={25} className="text-amber-400" />
              </div>
              <div>
                <h2 id="moq-popup-title" className="text-lg font-bold text-white">
                  Minimum Order Not Met
                </h2>
                <p className="text-xs text-gray-400">
                  Please complete the required quantity.
                </p>
              </div>
            </div>

            <p className="text-white font-semibold mb-4">
              {moqPopup.productName}
            </p>

            <div className="rounded-xl bg-black/30 border border-brand-border p-4 space-y-3">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-400">Minimum order required</span>
                <span className="text-white font-semibold">{moqPopup.minimum} buckets</span>
              </div>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-400">Currently in your cart</span>
                <span className="text-white font-semibold">
                  {moqPopup.current} {moqPopup.current === 1 ? "bucket" : "buckets"}
                </span>
              </div>
              <div className="border-t border-brand-border pt-3 flex justify-between gap-3 text-sm">
                <span className="text-amber-400 font-semibold">Additional quantity needed</span>
                <span className="text-amber-400 font-bold">
                  {moqPopup.remaining} {moqPopup.remaining === 1 ? "bucket" : "buckets"}
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-400 mt-4 leading-relaxed">
              Please add the remaining buckets to your cart before continuing to delivery and checkout.
            </p>

            <button
              type="button"
              onClick={() => setMoqPopup(null)}
              className="w-full mt-6 bg-brand-accent text-brand-black font-semibold rounded-lg px-5 py-3 hover:bg-brand-accent-lt transition-colors"
            >
              Return to Cart
            </button>
          </div>
        </div>
      )}
      {/* Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <Modal
            customerInfo={{
              fullName: delivery.fullName,
              phoneNumber: delivery.phoneNumber,
              emailAddress: delivery.emailAddress,
              deliveryAddress:
                fulfilmentMethod === "pickup"
                  ? ""
                  : delivery.deliveryAddress,
              state:
                fulfilmentMethod === "pickup"
                  ? ""
                  : delivery.state,
              city:
                fulfilmentMethod === "pickup"
                  ? ""
                  : delivery.city,
              notes: notes,
            }}
            cartItems={cart}
            fulfilmentMethod={fulfilmentMethod}
            onClose={() => setShowPayModal(false)}
          />
        </div>
      )}

      {/* ZOOMED WAX POLISH IMAGE POPUP */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged Wax Polish advert image"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            className="absolute top-5 right-5 z-[101] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white text-3xl flex items-center justify-center transition-colors"
            aria-label="Close enlarged image"
          >
            &times;
          </button>

          {/* Enlarged Image */}
          <img
            src={zoomedImage}
            alt="Enlarged Wax Polish advert"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl cursor-zoom-out"
          />

          <p className="absolute bottom-5 left-0 right-0 text-center text-white/70 text-xs">
            Click outside the image or press Escape to close
          </p>
        </div>
      )}

      <Footer />
    </main>
  );
}
