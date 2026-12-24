// "use client";

// import { useEffect, useState } from "react";
// import {
//   Loader2,
//   ShoppingBag,
//   Wallet,
//   ShieldCheck,
//   AlertCircle,
//   CheckCircle,
// } from "lucide-react";

// import {
//   apiInitializeNombaPayment,
//   apiGetMyWallet,
//   apiClearCart,
// } from "@/lib/userApi";

// interface CheckoutCartItem {
//   id: string;
//   itemType?: "product" | "tool";
//   productName: string;
//   name: string;
//   price: number;
//   quantity: number;
//   selectedColour?: string;
// }

// interface CheckoutCustomerInfo {
//   email: string;
//   name: string;
//   phone_number: string;
// }

// interface WalletData {
//   availableBalance: number;
//   pendingWithdrawalBalance: number;
//   isActive: boolean;
// }

// interface CartCheckoutProps {
//   cartItems: CheckoutCartItem[];
//   customerInfo: CheckoutCustomerInfo;
//   deliveryAddress: string;
//   state: string;
//   city: string;
//   fulfilmentMethod: "pickup" | "weighbill";
//   notes?: string;
//   deliveryFee: number;
//   referralCode?: string;
//   onSuccess: () => void;
// }

// export default function Payment({
//   cartItems,
//   customerInfo,
//   deliveryAddress,
//   state,
//   city,
//   notes,
//   deliveryFee,
//   fulfilmentMethod,
//   referralCode: initialReferralCode,
//   onSuccess,
// }: CartCheckoutProps) {
//   const [isLoading, setIsLoading] = useState(false);

//   const [error, setError] = useState("");

//   const [wallet, setWallet] = useState<WalletData | null>(null);

//   const [walletLoading, setWalletLoading] = useState(true);

//   const [useWallet, setUseWallet] = useState(false);

// const [referralCode, setReferralCode] = useState(
//   initialReferralCode || ""
// );

//   const [pendingReference, setPendingReference] = useState("");

//   const [pendingMessage, setPendingMessage] = useState("");

//   const [orderCompleted, setOrderCompleted] = useState(false);

//   // ==========================================
//   // FETCH CUSTOMER WALLET
//   // ==========================================

//   useEffect(() => {
//     let mounted = true;

//     const fetchWallet = async () => {
//       try {
//         setWalletLoading(true);

//         const response = await apiGetMyWallet();

//         if (!mounted) return;

//         if (response?.success && response?.wallet) {
//           setWallet({
//             availableBalance: Number(
//               response.wallet.availableBalance || 0
//             ),
//             pendingWithdrawalBalance: Number(
//               response.wallet.pendingWithdrawalBalance || 0
//             ),
//             isActive: response.wallet.isActive === true,
//           });
//         }
//       } catch (walletError) {
//         console.error(
//           "Unable to load checkout wallet:",
//           walletError
//         );

//         if (mounted) {
//           setWallet(null);
//         }
//       } finally {
//         if (mounted) {
//           setWalletLoading(false);
//         }
//       }
//     };

//     void fetchWallet();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   // ==========================================
//   // ORDER TOTAL
//   // ==========================================

//   const subtotal = cartItems.reduce(
//     (total, item) =>
//       total + Number(item.price) * Number(item.quantity),
//     0
//   );

//   const totalAmount = subtotal + deliveryFee;

//   const availableBalance = Number(
//     wallet?.availableBalance || 0
//   );

//   const estimatedWalletContribution =
//     useWallet && wallet?.isActive
//       ? Math.min(availableBalance, totalAmount)
//       : 0;

//   const estimatedExternalPayment = Math.max(
//     0,
//     totalAmount - estimatedWalletContribution
//   );

//   const formatMoney = (amount: number) =>
//     `₦${Number(amount || 0).toLocaleString("en-NG", {
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 2,
//     })}`;

//   // ==========================================
//   // CLEAR CART AFTER WALLET-ONLY PAYMENT
//   // ==========================================

//   const completeWalletOnlyOrder = async () => {
//     if (orderCompleted) return;

//     setOrderCompleted(true);

//     try {
//       await apiClearCart();
//     } catch (cartError) {
//       console.error(
//         "Wallet payment succeeded, but cart clearing failed:",
//         cartError
//       );
//     }

//     onSuccess();
//   };

//   // ==========================================
//   // INITIALIZE PAYMENT
//   // ==========================================

//   const handlePayment = async () => {
//     if (isLoading || pendingReference || orderCompleted) {
//       return;
//     }

//     setError("");

//     if (!cartItems.length) {
//       setError("Your cart is empty.");
//       return;
//     }

//    if (!customerInfo.email) {
//   setError("Please provide your email address.");
//   return;
// }

// if (
//   fulfilmentMethod === "weighbill" &&
//   (!deliveryAddress || !state || !city)
// ) {
//   setError(
//     "Please complete your delivery address, state and city."
//   );
//   return;
// }

//     if (
//       !Number.isFinite(totalAmount) ||
//       totalAmount <= 0
//     ) {
//       setError("Your order total is invalid.");
//       return;
//     }

//     if (
//       referralCode.trim() &&
//       !/^[A-Za-z]{5}$/.test(referralCode.trim())
//     ) {
//       setError(
//         "Referral codes must contain exactly 5 letters."
//       );
//       return;
//     }

//     if (
//       useWallet &&
//       (!wallet || !wallet.isActive)
//     ) {
//       setError(
//         "Your wallet is unavailable. Please continue without wallet payment."
//       );
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const response = await apiInitializeNombaPayment({
//         deliveryAddress,
//         state,
//         city,
//         notes,

//         referralCode: referralCode.trim().toUpperCase(),

//         useWallet,

//         orderedProducts: cartItems.map((item) => {
//           const isTool = item.itemType === "tool";

//           return {
//             itemType: isTool ? "tool" : "product",

//             ...(isTool
//               ? {
//                   toolId: item.id,
//                 }
//               : {
//                   productId: item.id,
//                   selectedColour:
//                     item.selectedColour || "Default",
//                 }),

//             quantity: item.quantity,
//           };
//         }),
//       });

//       // ======================================
//       // UNCERTAIN NOMBA CHECKOUT
//       // ======================================

//       if (
//         response?.pending === true ||
//         response?.checkoutStatus === "unknown"
//       ) {
//         setPendingReference(
//           response.reference || ""
//         );

//         setPendingMessage(
//           response.message ||
//             "We could not confirm the Nomba checkout response. Your order and wallet reservation have been preserved. Please contact support before attempting another payment."
//         );

//         setIsLoading(false);

//         return;
//       }

//       // ======================================
//       // WALLET-ONLY PAYMENT
//       // ======================================

//       if (
//         response?.success &&
//         response?.paid &&
//         response?.walletOnly
//       ) {
//         await completeWalletOnlyOrder();
//         return;
//       }

//       // ======================================
//       // NOMBA PAYMENT
//       // ======================================

//       if (
//         response?.success &&
//         response?.checkoutLink
//       ) {
//         window.location.assign(response.checkoutLink);
//         return;
//       }

//       throw new Error(
//         response?.message ||
//           "Unable to start your payment. Please try again."
//       );
//     } catch (err: unknown) {
//       console.error(
//         "Checkout initialization error:",
//         err
//       );

//       const message =
//         err instanceof Error
//           ? err.message
//           : "Payment could not be initialized. Please try again.";

//       setError(message);
//       setIsLoading(false);
//     }
//   };

//   // ==========================================
//   // RENDER
//   // ==========================================

//   return (
//     <div className="w-full space-y-4">

//       {/* ORDER SUMMARY */}

//       <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">

//         <div className="flex justify-between text-sm text-gray-600">
//           <span>Products and tools subtotal</span>

//           <span>{formatMoney(subtotal)}</span>
//         </div>

//         <div className="flex justify-between text-sm text-gray-600">
//           <span>Delivery fee</span>

//           <span>{formatMoney(deliveryFee)}</span>
//         </div>

//         <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900">
//           <span>Total order amount</span>

//           <span>{formatMoney(totalAmount)}</span>
//         </div>

//       </div>

//       {/* WALLET PAYMENT OPTION */}

//       <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">

//         <div className="flex items-center gap-2 text-emerald-900">
//           <Wallet size={20} />

//           <h3 className="font-bold text-sm">
//             Paintdomain Wallet
//           </h3>
//         </div>

//         {walletLoading ? (
//           <div className="flex items-center gap-2 text-sm text-gray-600">
//             <Loader2 size={15} className="animate-spin" />

//             Loading wallet balance...
//           </div>
//         ) : wallet ? (
//           <>
//             <div className="flex justify-between items-center gap-3">

//               <div>
//                 <p className="text-xs text-gray-600">
//                   Available balance
//                 </p>

//                 <p className="text-xl font-bold text-emerald-900">
//                   {formatMoney(availableBalance)}
//                 </p>
//               </div>

//               <div className="text-right">
//                 <p className="text-xs text-gray-600">
//                   Pending withdrawals
//                 </p>

//                 <p className="text-sm font-semibold text-gray-700">
//                   {formatMoney(
//                     wallet.pendingWithdrawalBalance
//                   )}
//                 </p>
//               </div>

//             </div>

//             {wallet.isActive ? (
//               <label className="flex items-start gap-3 cursor-pointer border-t border-emerald-200 pt-3">

//                 <input
//                   type="checkbox"
//                   checked={useWallet}
//                   onChange={(event) =>
//                     setUseWallet(event.target.checked)
//                   }
//                   disabled={
//   isLoading ||
//   !!pendingReference ||
//   availableBalance <= 0
// }
//                   className="mt-1 h-4 w-4 accent-emerald-700"
//                 />

//                 <span className="flex-1">

//                   <span className="block text-sm font-semibold text-emerald-950">
//                     Use my wallet balance
//                   </span>

//                   <span className="block text-xs text-gray-600 mt-1">
//                     Apply your available wallet balance to this order.
//                     Any remaining amount will be paid through Nomba.
//                   </span>

//                 </span>

//               </label>
//             ) : (
//               <p className="text-xs text-red-700 border-t border-emerald-200 pt-3">
//                 Your wallet is currently unavailable.
//               </p>
//             )}

//             {useWallet && wallet.isActive && (
//               <div className="rounded-lg bg-white border border-emerald-200 p-3 space-y-2">

//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-600">
//                     Wallet contribution
//                   </span>

//                   <span className="font-semibold text-emerald-800">
//                     {formatMoney(
//                       estimatedWalletContribution
//                     )}
//                   </span>
//                 </div>

//                 <div className="flex justify-between text-sm">
//                   <span className="text-gray-600">
//                     Remaining Nomba payment
//                   </span>

//                   <span className="font-semibold text-gray-900">
//                     {formatMoney(
//                       estimatedExternalPayment
//                     )}
//                   </span>
//                 </div>

//               </div>
//             )}
//           </>
//         ) : (
//           <p className="text-xs text-gray-600">
//             Your wallet balance could not be loaded. You can still
//             continue with Nomba payment.
//           </p>
//         )}

//       </div>

//       {/* REFERRAL CODE */}

//       <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-2">

//         <label
//           htmlFor="checkout-referral-code"
//           className="block text-sm font-semibold text-gray-800"
//         >
//           Referral Code (Optional)
//         </label>

//         <input
//           id="checkout-referral-code"
//           type="text"
//           value={referralCode}
//           onChange={(event) =>
//             setReferralCode(
//               event.target.value
//                 .toUpperCase()
//                 .replace(/[^A-Z]/g, "")
//                 .slice(0, 5)
//             )
//           }
//           placeholder="Enter 5-letter referral code"
//           maxLength={5}
//           disabled={isLoading || !!pendingReference}
//           className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 uppercase outline-none focus:border-emerald-700"
//         />

//         <p className="text-xs text-gray-500">
//           Enter the referral code of the person who introduced
//           you to Paintdomain.
//         </p>

//       </div>

//       {/* PENDING CHECKOUT NOTICE */}

//       {pendingReference && (
//         <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2">

//           <div className="flex items-center gap-2 text-amber-900">
//             <AlertCircle size={19} />

//             <p className="font-bold text-sm">
//               Payment Confirmation Pending
//             </p>
//           </div>

//           <p className="text-sm text-amber-900 leading-6">
//             {pendingMessage}
//           </p>

//           {pendingReference && (
//             <p className="text-xs text-amber-800 break-all">
//               Order reference: {pendingReference}
//             </p>
//           )}

//           <p className="text-xs font-semibold text-amber-900">
//             Do not submit another checkout for this order.
//           </p>

//         </div>
//       )}

//       {/* ERROR MESSAGE */}

//       {error && (
//         <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
//           {error}
//         </div>
//       )}

//       {/* WALLET-ONLY INFORMATION */}

//       {useWallet &&
//         estimatedExternalPayment === 0 &&
//         totalAmount > 0 && (
//           <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-900">

//             <CheckCircle
//               size={18}
//               className="mt-0.5 flex-shrink-0"
//             />

//             <p>
//               Your available wallet balance is sufficient to pay
//               for this entire order. No external Nomba payment
//               will be required.
//             </p>

//           </div>
//         )}

//       {/* PAYMENT BUTTON */}

//       {!pendingReference && (
//         <button
//           type="button"
//           onClick={handlePayment}
//           disabled={
//             isLoading ||
//             cartItems.length === 0 ||
//             orderCompleted
//           }
//           className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#1B5E20] px-5 py-4 font-semibold text-white transition hover:bg-[#144a19] disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {isLoading ? (
//             <>
//               <Loader2 className="h-5 w-5 animate-spin" />

//               Preparing secure payment...
//             </>
//           ) : useWallet &&
//             estimatedExternalPayment === 0 ? (
//             <>
//               <Wallet className="h-5 w-5" />

//               Pay with Wallet
//             </>
//           ) : (
//             <>
//               <ShoppingBag className="h-5 w-5" />

//               {useWallet
//                 ? `Pay ${formatMoney(
//                     estimatedExternalPayment
//                   )} with Nomba`
//                 : `Pay ${formatMoney(totalAmount)} with Nomba`}
//             </>
//           )}
//         </button>
//       )}

//       <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
//         <ShieldCheck size={15} />

//         Secure payment powered by Nomba.
//       </div>

//     </div>
//   );
// }



"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  ShoppingBag,
  Wallet,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import {
  apiInitializeNombaPayment,
  apiGetMyWallet,
  apiClearCart,
} from "@/lib/userApi";

interface CheckoutCartItem {
  id: string;
  itemType?: "product" | "tool";
  productName: string;
  name: string;
  price: number;
  quantity: number;
  selectedColour?: string;
}

interface CheckoutCustomerInfo {
  email: string;
  name: string;
  phone_number: string;
}

interface WalletData {
  availableBalance: number;
  pendingWithdrawalBalance: number;
  isActive: boolean;
}

interface CartCheckoutProps {
  cartItems: CheckoutCartItem[];
  customerInfo: CheckoutCustomerInfo;
  deliveryAddress: string;
  state: string;
  city: string;
  fulfilmentMethod: "pickup" | "weighbill";
  notes?: string;
  deliveryFee: number;
  referralCode?: string;
  onSuccess: () => void;
}

export default function Payment({
  cartItems,
  customerInfo,
  deliveryAddress,
  state,
  city,
  notes,
  deliveryFee,
  fulfilmentMethod,
  referralCode: initialReferralCode,
  onSuccess,
}: CartCheckoutProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [walletLoading, setWalletLoading] = useState(true);
  const [useWallet, setUseWallet] = useState(false);
  const [referralCode, setReferralCode] = useState(
    initialReferralCode || ""
  );
  const [pendingReference, setPendingReference] = useState("");
  const [pendingMessage, setPendingMessage] = useState("");
  const [orderCompleted, setOrderCompleted] = useState(false);

  // ==========================================
  // FETCH CUSTOMER WALLET
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const fetchWallet = async () => {
      try {
        setWalletLoading(true);

        const response = await apiGetMyWallet();

        if (!mounted) return;

        if (response?.success && response?.wallet) {
          setWallet({
            availableBalance: Number(
              response.wallet.availableBalance || 0
            ),
            pendingWithdrawalBalance: Number(
              response.wallet.pendingWithdrawalBalance || 0
            ),
            isActive: response.wallet.isActive === true,
          });
        }
      } catch (walletError) {
        console.error(
          "Unable to load checkout wallet:",
          walletError
        );

        if (mounted) {
          setWallet(null);
        }
      } finally {
        if (mounted) {
          setWalletLoading(false);
        }
      }
    };

    void fetchWallet();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================
  // ORDER TOTAL
  // ==========================================

  const subtotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  // Pickup must never attract a logistics fee.
  const effectiveDeliveryFee =
    fulfilmentMethod === "pickup" ? 0 : deliveryFee;

  const totalAmount = subtotal + effectiveDeliveryFee;

  const availableBalance = Number(
    wallet?.availableBalance || 0
  );

  const estimatedWalletContribution =
    useWallet && wallet?.isActive
      ? Math.min(availableBalance, totalAmount)
      : 0;

  const estimatedExternalPayment = Math.max(
    0,
    totalAmount - estimatedWalletContribution
  );

  const formatMoney = (amount: number) =>
    `₦${Number(amount || 0).toLocaleString("en-NG", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;

  // ==========================================
  // CLEAR CART AFTER WALLET-ONLY PAYMENT
  // ==========================================

  const completeWalletOnlyOrder = async () => {
    if (orderCompleted) return;

    setOrderCompleted(true);

    try {
      await apiClearCart();
    } catch (cartError) {
      console.error(
        "Wallet payment succeeded, but cart clearing failed:",
        cartError
      );
    }

    onSuccess();
  };

  // ==========================================
  // INITIALIZE PAYMENT
  // ==========================================

  const handlePayment = async () => {
    if (isLoading || pendingReference || orderCompleted) {
      return;
    }

    setError("");

    if (!cartItems.length) {
      setError("Your cart is empty.");
      return;
    }

    if (!customerInfo.email?.trim()) {
      setError("Please provide your email address.");
      return;
    }

    if (
      fulfilmentMethod === "weighbill" &&
      (!deliveryAddress?.trim() ||
        !state?.trim() ||
        !city?.trim())
    ) {
      setError(
        "Please complete your delivery address, state and city."
      );
      return;
    }

    if (
      !Number.isFinite(totalAmount) ||
      totalAmount <= 0
    ) {
      setError("Your order total is invalid.");
      return;
    }

    if (
      referralCode.trim() &&
      !/^[A-Za-z]{5}$/.test(referralCode.trim())
    ) {
      setError(
        "Referral codes must contain exactly 5 letters."
      );
      return;
    }

    if (
      useWallet &&
      (!wallet || !wallet.isActive)
    ) {
      setError(
        "Your wallet is unavailable. Please continue without wallet payment."
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiInitializeNombaPayment({
        fulfilmentMethod,

        // Pickup orders do not require delivery details.
        deliveryAddress:
          fulfilmentMethod === "pickup"
            ? ""
            : deliveryAddress,

        state:
          fulfilmentMethod === "pickup"
            ? ""
            : state,

        city:
          fulfilmentMethod === "pickup"
            ? ""
            : city,

        notes,

        referralCode: referralCode.trim().toUpperCase(),

        useWallet,

        orderedProducts: cartItems.map((item) => {
          const isTool = item.itemType === "tool";

          return {
            itemType: isTool ? "tool" : "product",

            ...(isTool
              ? {
                  toolId: item.id,
                }
              : {
                  productId: item.id,
                  selectedColour:
                    item.selectedColour || "Default",
                }),

            quantity: item.quantity,
          };
        }),
      });

      // ======================================
      // UNCERTAIN NOMBA CHECKOUT
      // ======================================

      if (
        response?.pending === true ||
        response?.checkoutStatus === "unknown"
      ) {
        setPendingReference(
          response.reference || ""
        );

        setPendingMessage(
          response.message ||
            "We could not confirm the Nomba checkout response. Your order and wallet reservation have been preserved. Please contact support before attempting another payment."
        );

        setIsLoading(false);

        return;
      }

      // ======================================
      // WALLET-ONLY PAYMENT
      // ======================================

      if (
        response?.success &&
        response?.paid &&
        response?.walletOnly
      ) {
        await completeWalletOnlyOrder();
        return;
      }

      // ======================================
      // NOMBA PAYMENT
      // ======================================

      if (
        response?.success &&
        response?.checkoutLink
      ) {
        window.location.assign(response.checkoutLink);
        return;
      }

      throw new Error(
        response?.message ||
          "Unable to start your payment. Please try again."
      );
    } catch (err: unknown) {
      console.error(
        "Checkout initialization error:",
        err
      );

      const message =
        err instanceof Error
          ? err.message
          : "Payment could not be initialized. Please try again.";

      setError(message);
      setIsLoading(false);
    }
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="w-full space-y-4">

      {/* ORDER SUMMARY */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">

        <div className="flex justify-between text-sm text-gray-600">
          <span>Products and tools subtotal</span>
          <span>{formatMoney(subtotal)}</span>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>
            {fulfilmentMethod === "pickup"
              ? "Customer pickup fee"
              : "Weighbill delivery fee"}
          </span>

          <span>
            {fulfilmentMethod === "pickup"
              ? "FREE"
              : formatMoney(effectiveDeliveryFee)}
          </span>
        </div>

        <div className="flex justify-between text-sm text-gray-600">
          <span>Fulfilment method</span>

          <span className="font-medium text-gray-800">
            {fulfilmentMethod === "pickup"
              ? "Customer Pickup"
              : "Weighbill Delivery"}
          </span>
        </div>

        <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900">
          <span>Total order amount</span>
          <span>{formatMoney(totalAmount)}</span>
        </div>

      </div>

      {/* WALLET PAYMENT OPTION */}

      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">

        <div className="flex items-center gap-2 text-emerald-900">
          <Wallet size={20} />

          <h3 className="font-bold text-sm">
            Paintdomain Wallet
          </h3>
        </div>

        {walletLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Loader2 size={15} className="animate-spin" />
            Loading wallet balance...
          </div>
        ) : wallet ? (
          <>
            <div className="flex justify-between items-center gap-3">

              <div>
                <p className="text-xs text-gray-600">
                  Available balance
                </p>

                <p className="text-xl font-bold text-emerald-900">
                  {formatMoney(availableBalance)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-600">
                  Pending withdrawals
                </p>

                <p className="text-sm font-semibold text-gray-700">
                  {formatMoney(
                    wallet.pendingWithdrawalBalance
                  )}
                </p>
              </div>

            </div>

            {wallet.isActive ? (
              <label className="flex items-start gap-3 cursor-pointer border-t border-emerald-200 pt-3">

                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(event) =>
                    setUseWallet(event.target.checked)
                  }
                  disabled={
                    isLoading ||
                    !!pendingReference ||
                    availableBalance <= 0
                  }
                  className="mt-1 h-4 w-4 accent-emerald-700"
                />

                <span className="flex-1">

                  <span className="block text-sm font-semibold text-emerald-950">
                    Use my wallet balance
                  </span>

                  <span className="block text-xs text-gray-600 mt-1">
                    Apply your available wallet balance to this order.
                    Any remaining amount will be paid through Nomba.
                  </span>

                </span>

              </label>
            ) : (
              <p className="text-xs text-red-700 border-t border-emerald-200 pt-3">
                Your wallet is currently unavailable.
              </p>
            )}

            {useWallet && wallet.isActive && (
              <div className="rounded-lg bg-white border border-emerald-200 p-3 space-y-2">

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Wallet contribution
                  </span>

                  <span className="font-semibold text-emerald-800">
                    {formatMoney(
                      estimatedWalletContribution
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    Remaining Nomba payment
                  </span>

                  <span className="font-semibold text-gray-900">
                    {formatMoney(
                      estimatedExternalPayment
                    )}
                  </span>
                </div>

              </div>
            )}
          </>
        ) : (
          <p className="text-xs text-gray-600">
            Your wallet balance could not be loaded. You can still
            continue with Nomba payment.
          </p>
        )}

      </div>

      {/* REFERRAL CODE */}

      <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-2">

        <label
          htmlFor="checkout-referral-code"
          className="block text-sm font-semibold text-gray-800"
        >
          Referral Code (Optional)
        </label>

        <input
          id="checkout-referral-code"
          type="text"
          value={referralCode}
          onChange={(event) =>
            setReferralCode(
              event.target.value
                .toUpperCase()
                .replace(/[^A-Z]/g, "")
                .slice(0, 5)
            )
          }
          placeholder="Enter 5-letter referral code"
          maxLength={5}
          disabled={isLoading || !!pendingReference}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 uppercase outline-none focus:border-emerald-700"
        />

        <p className="text-xs text-gray-500">
          Enter the referral code of the person who introduced
          you to Paintdomain.
        </p>

      </div>

      {/* PENDING CHECKOUT NOTICE */}

      {pendingReference && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2">

          <div className="flex items-center gap-2 text-amber-900">
            <AlertCircle size={19} />

            <p className="font-bold text-sm">
              Payment Confirmation Pending
            </p>
          </div>

          <p className="text-sm text-amber-900 leading-6">
            {pendingMessage}
          </p>

          <p className="text-xs text-amber-800 break-all">
            Order reference: {pendingReference}
          </p>

          <p className="text-xs font-semibold text-amber-900">
            Do not submit another checkout for this order.
          </p>

        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* WALLET-ONLY INFORMATION */}

      {useWallet &&
        estimatedExternalPayment === 0 &&
        totalAmount > 0 && (
          <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-900">

            <CheckCircle
              size={18}
              className="mt-0.5 flex-shrink-0"
            />

            <p>
              Your available wallet balance is sufficient to pay
              for this entire order. No external Nomba payment
              will be required.
            </p>

          </div>
        )}

      {/* PAYMENT BUTTON */}

      {!pendingReference && (
        <button
          type="button"
          onClick={handlePayment}
          disabled={
            isLoading ||
            cartItems.length === 0 ||
            orderCompleted
          }
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#1B5E20] px-5 py-4 font-semibold text-white transition hover:bg-[#144a19] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Preparing secure payment...
            </>
          ) : useWallet &&
            estimatedExternalPayment === 0 ? (
            <>
              <Wallet className="h-5 w-5" />
              Pay with Wallet
            </>
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" />

              {useWallet
                ? `Pay ${formatMoney(
                    estimatedExternalPayment
                  )} with Nomba`
                : `Pay ${formatMoney(totalAmount)} with Nomba`}
            </>
          )}
        </button>
      )}

      <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
        <ShieldCheck size={15} />
        Secure payment powered by Nomba.
      </div>

    </div>
  );
}