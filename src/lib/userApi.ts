import endpointRoute from "@/lib/endpointRoute";

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const apiSignup = (body: {
  firstName: string; lastName: string;
  email: string; phoneNumber: string; password: string;
}) => endpointRoute.post("/auth/signup", body).then((r) => r.data);

export const apiLogin = (body: { email: string; password: string }) =>
  endpointRoute.post("/auth/login", body).then((r) => r.data);

export const apiLogout = () =>
  endpointRoute.post("/auth/logout").then((r) => r.data);

export const apiChangePassword = (body: {
  currentPassword: string; newPassword: string;
}) => endpointRoute.put("/auth/change-password", body).then((r) => r.data);

export const apiForgotPassword = (body: { email: string }) =>
  endpointRoute.post("/auth/forgot-password", body).then((r) => r.data);

// export const apiResetPassword = (body: { token: string; password: string }) =>
//   endpointRoute.post("/auth/reset-password", body).then((r) => r.data);

// ── USER PROFILE ──────────────────────────────────────────────────────────────
export const apiGetProfile = () =>
  endpointRoute.get("/users/profile").then((r) => r.data);

// export const apiUpdateProfile = (body: {
//   firstName?: string; lastName?: string;
//   email?: string; phoneNumber?: string; profileImage?: string;
// }) => endpointRoute.put("/users/profile", body).then((r) => r.data);

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
export const apiGetProducts = (params?: {
  category?: string; search?: string; page?: number; limit?: number;
}) => endpointRoute.get("/products", { params }).then((r) => r.data);

export const apiGetProduct = (id: string) =>
  endpointRoute.get(`/products/${id}`).then((r) => r.data);

// ── ORDERS ────────────────────────────────────────────────────────────────────

export const apiCreateOrder = (body: {
  deliveryAddress: string;
  state: string;
  city: string;
  orderedProducts: {
    itemType?: "product" | "tool";
    productId?: string;
    toolId?: string;
    selectedColour?: string;
    quantity: number;
  }[];
  paymentMethod: "flutterwave" | "paystack" | "bank-transfer";
  notes?: string;
  paymentReference?: string;
}) => endpointRoute.post("/orders", body).then((r) => r.data);


export const apiGetOrder = (id: string) =>
  endpointRoute.get(`/orders/${id}`).then((r) => r.data);

// ── LEADS ─────────────────────────────────────────────────────────────────────
export const apiCreateLead = (body: {
  fullName: string; emailAddress: string; phoneNumber: string;
  location: string;
  leadSource: "Newsletter" | "Quote Request" | "Painter Request" | "Estimator Request";
  message?: string;
}) => endpointRoute.post("/leads", body).then((r) => r.data);

// ── PAINTER REQUEST ───────────────────────────────────────────────────────────
export const apiSubmitPainterRequest = (body: {
  fullName: string; phoneNumber: string; email: string;
  propertyLocation: string; projectType: string; propertyType: string;
  projectDescription: string; preferredStartDate: string; additionalNotes?: string;
}) => endpointRoute.post("/painter-requests ", body).then((r) => r.data);

// ── SITE ESTIMATOR ────────────────────────────────────────────────────────────
export const apiCreateSiteEstimator = (body: {
  fullName: string; phoneNumber: string; email: string;
  propertyLocation: string; propertyType: string;
  preferredInspectionDate: string; additionalNotes?: string;
  numberOfRooms?: number; 
}) => endpointRoute.post("/site-estimator", body).then((r) => r.data);

// ── PORTFOLIO ─────────────────────────────────────────────────────────────────
export const apiGetPortfolio = () =>
  endpointRoute.get("/portfolio").then((r) => r.data);

export const apiGetPortfolioProject = (id: string) =>
  endpointRoute.get(`/portfolio/${id}`).then((r) => r.data);

// ── BLOG ──────────────────────────────────────────────────────────────────────
export const apiGetBlogs = (params?: {
  tag?: string; search?: string; page?: number;
}) => endpointRoute.get("/blogs", { params }).then((r) => r.data);

export const apiGetBlog = (id: string) =>
  endpointRoute.get(`/blogs/${id}`).then((r) => r.data);

// ── NEWSLETTER ────────────────────────────────────────────────────────────────
export const apiSubscribeNewsletter = (body: { email: string }) =>
  endpointRoute.post("/newsletter/subscribe", body).then((r) => r.data);

// ── CONTACT ───────────────────────────────────────────────────────────────────
export const apiSubmitContact = (body: {
  fullName: string; email: string; phoneNumber: string;
  subject: string; message: string;
}) => endpointRoute.post("/contact", body).then((r) => r.data);

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
export const apiInitializePayment = (body: {
  orderId: string; amount: number; email: string;
}) => endpointRoute.post("/payments/initialize", body).then((r) => r.data);

export const apiVerifyPayment = (body: { reference: string }) =>
  endpointRoute.post("/payments/verify", body).then((r) => r.data);

export const apiGetPaymentHistory = () =>
  endpointRoute.get("/payments/history").then((r) => r.data);

// cart
// ── PORTFOLIO ─────────────────────────────────────────────────────────────────
// export const apiAddToCart = (body: { productId: string; quantity: number; selectedColour: string }) =>
//   endpointRoute.post("/cart", body).then((r) => r.data);


export const apiGetCart = () =>
  endpointRoute.get("/cart").then((r) => r.data);

export const apiUpdateCartItem = (
  id: string,
  body: {
    quantity: number;
    itemType?: "product" | "tool";
  }
) => endpointRoute.patch(`/cart/${id}`, body).then((r) => r.data);

export const apiRemoveFromCart = (
  id: string,
  itemType: "product" | "tool" = "product"
) =>
  endpointRoute.delete(`/cart/${id}`, {
    params: { itemType },
  }).then((r) => r.data);


// 
// ════════════════════════════════════════════════════════════════════════════
// ADD THESE TO src/lib/userApi.ts
// ════════════════════════════════════════════════════════════════════════════

// ── PROFILE ───────────────────────────────────────────────────────────────────

export const apiUpdateProfile = (body: {
  firstName: string;
  lastName: string;
  phoneNumber: string;
}) => endpointRoute.put("/users/profile", body).then((r) => r.data);


export const userGetStatus = () =>
  endpointRoute.get(`/auth/status`).then((r) => r.data);

export const userGetOrderss = () =>
  endpointRoute.get(`/orders/my-orders`).then((r) => r.data);


export const apiResetPassword = (body: {
  email: string;
  
}) => endpointRoute.put("auth/forgot-password", body).then((r) => r.data);

export const apiSetNewPassword = (token:string,body: { password: string,confirmPassword:string }) =>
  endpointRoute.put(`auth/reset-password?${`token=${token}`}`, body).then((r) => r.data);


// ════════════════════════════════════════════════════════════════════════════
// PASTE INTO src/lib/userApi.ts
// ════════════════════════════════════════════════════════════════════════════

export const apiGetAllMedia = () =>
  endpointRoute.get("/media").then((r) => r.data);

export const apiGetSingleMedia = (id: string) =>
  endpointRoute.get(`/media/${id}`).then((r) => r.data);


// painters
export const apiGetPainters = () => endpointRoute.get("/painters").then((r) => r.data);


// get painter by id
export const apiGetPainterReview = (id: string) =>
  endpointRoute.get(`/reviews/painter/${id}`).then((r) => r.data);

export const apiRequestAPainter = (body: {
  fullName: string;
  phoneNumber: string;
  email: string;
  propertyLocation: string;
  projectType: string;
  propertyType: string;
  projectDescription: string;
  preferredStartDate: string;
  additionalNotes: string;
  selectedPainter: string; // PAINTER_PROFILE_ID
}) => endpointRoute.post("/painter-requests", body).then((r) => r.data);



export const apiCreateReview = (body: {
  requestId: string;
  rating: number;
  review: string;
}) => endpointRoute.post("/reviews", body).then((r) => r.data);
// No auth required per spec

export const apiGetPainterReviews = (painterId: string) =>
  endpointRoute.get(`/reviews/painter/${painterId}`).then((r) => r.data);
// Response: { success, reviews: [{ _id, requestId, rating, review, createdAt, hidden }] }

export const apiGetMyReviews = () =>
  endpointRoute.get("/reviews/my-reviews").then((r) => r.data);
// Auth: Painter Token
// Response: { success, reviews: [{ _id, requestId, rating, review, createdAt, hidden }] }

export const getMyBookedPainters = () =>
  endpointRoute.get("/reviews/my-booked-painters").then((r) => r.data);

export const apiAddReview = (body: {
  requestId: string;
  rating: number;
  review: string;
  comment:string

}) => endpointRoute.post("/reviews", body).then((r) => r.data);
// No 
/**
 * Register a new Painter Account
 * Endpoint: /painters/register
 * Method: POST
 * Body payload structure: multipart/form-data
 */
export const apiSignUpAsAPainter = (formData: FormData) =>
  endpointRoute.post("/painters/register", formData).then((r) => r.data);


export const userGetAllHeroBanners = () =>
  endpointRoute.get("/hero").then((r) => r.data);



// Response shape:
// { products: [{ _id, productName, productCategory, productDescription, price,
//                coverageInformation, productFeatures, questions, status,
//                productImages: ["bucket-url"],
//                variants: [{ _id, colourName, colourCode, image: { url, publicId } }] }] }
 
export const apiGetSingleProduct = (id: string) =>
  endpointRoute.get(`/products/${id}`).then((r) => r.data);
 
// ── CART (updated — selectedColour should now be the variant _id) ─────────────
 

export const apiAddToCart = (body: {
  productId: string;
  quantity: number;
  selectedColour: string;
}) => endpointRoute.post("/cart", body).then((r) => r.data);

export const apiAddToolToCart = (body: {
  toolId: string;
  quantity: number;
}) =>
  endpointRoute.post(
    "/cart",
    {
      itemType: "tool",
      toolId: body.toolId,
      quantity: body.quantity,
    }
  ).then((r) => r.data);



export const apiClearCart  = () =>
  endpointRoute.delete("/cart").then((r) => r.data);




// PAINTER ESTIMATOR

export const apiCreatePaintingEstimate = (body: {
  fullName: string;
  phoneNumber: string;
  email: string;
  buildingType: string;
  bedrooms: number;
  paintType: string;
  finishLevel: string;
  location: string;
  extras: string[];
}) =>
  endpointRoute
    .post("/painting-estimator", body)
    .then((r) => r.data);


export const apiInitializePaintingEstimatePayment = (
  estimateId: string,
) =>
  endpointRoute
    .post(
      `/painting-estimator/${estimateId}/payment`,
    )
    .then((r) => r.data);


export const apiVerifyPaintingEstimatePayment = (
  estimateId: string,
  transactionId: string,
) =>
  endpointRoute
    .post(
      `/painting-estimator/${estimateId}/verify-payment`,
      {
        transactionId,
      },
    )
    .then((r) => r.data);


export const apiGetPaintingEstimate = (
  estimateId: string,
) =>
  endpointRoute
    .get(
      `/painting-estimator/${estimateId}`,
    )
    .then((r) => r.data);


    // QR CODE GENERATOR
export const apiCreateQRCode = (body: {
  title: string;
  url: string;
}) => endpointRoute.post("/qr-codes", body).then((r) => r.data);

export const apiGetQRCodes = () =>
  endpointRoute.get("/qr-codes").then((r) => r.data);

export const apiDeleteQRCode = (id: string) =>
  endpointRoute.delete(`/qr-codes/${id}`).then((r) => r.data);





// ==========================================
// NOMBA PAYMENT API
// ==========================================


export const apiInitializeNombaPayment = (body: {
  deliveryAddress: string;
  state: string;
  city: string;
  fulfilmentMethod: "pickup" | "weighbill";
  notes?: string;
  referralCode?: string;
  useWallet?: boolean;
  orderedProducts: {
    itemType?: "product" | "tool";
    productId?: string;
    toolId?: string;
    selectedColour?: string;
    quantity: number;
  }[];
}) =>
  endpointRoute
    .post("/payments/nomba/initialize", body)
    .then((response) => response.data);


export const apiVerifyNombaPayment = (reference: string) =>
  endpointRoute
    .post("/payments/nomba/verify", { reference })
    .then((response) => response.data);
// ==========================================
// WALLET, REFERRAL AND WITHDRAWAL API
// ==========================================

export const apiGetMyWallet = () =>
  endpointRoute.get("/wallet").then((r) => r.data);

export const apiGetMyWalletTransactions = (params?: {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
}) =>
  endpointRoute.get("/wallet/transactions", { params }).then((r) => r.data);

export const apiGetMyReferralStats = () =>
  endpointRoute.get("/referrals").then((r) => r.data);

export const apiGetMyReferralHistory = (params?: {
  page?: number;
  limit?: number;
}) =>
  endpointRoute.get("/referrals/history", { params }).then((r) => r.data);

export const apiRequestWalletWithdrawal = (body: {
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}) =>
  endpointRoute.post("/wallet/withdrawals", body).then((r) => r.data);

export const apiGetMyWithdrawals = (params?: {
  page?: number;
  limit?: number;
}) =>
  endpointRoute.get("/wallet/withdrawals", { params }).then((r) => r.data);




  // ==========================================
// ADMIN DISTRIBUTOR MANAGEMENT
// ==========================================

export const adminGetDistributors = (params?: {
  page?: number;
  limit?: number;
  status?: "active" | "suspended";
}) =>
  endpointRoute
    .get("/admin/distributors", { params })
    .then((r) => r.data);

export const adminCreateDistributor = (body: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}) =>
  endpointRoute
    .post("/admin/distributors", body)
    .then((r) => r.data);

export const adminUpdateDistributor = (
  id: string,
  body: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }
) =>
  endpointRoute
    .put(`/admin/distributors/${id}`, body)
    .then((r) => r.data);

export const adminUpdateDistributorStatus = (
  id: string,
  active: boolean
) =>
  endpointRoute
    .patch(`/admin/distributors/${id}/status`, { active })
    .then((r) => r.data);

export const adminResetDistributorPassword = (id: string) =>
  endpointRoute
    .post(`/admin/distributors/${id}/reset-password`)
    .then((r) => r.data);
// ==========================================
// PRIVATE DISTRIBUTOR SHOP
// ==========================================

export interface DistributorShopProduct {
  _id: string;
  productName: string;
  productCategory: string;
  description?: string;
  wholesalePrice: number;
  productImages: {
    url: string;
    publicId?: string;
  }[];
  stockAvailability: "available" | "out_of_stock";
  minimumOrderQuantity: number;
  createdAt?: string;
}

export interface DistributorShopResponse {
  success: boolean;
  products: DistributorShopProduct[];
  categories: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const distributorGetShopProducts = (params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}) =>
  endpointRoute
    .get("/distributor-shop/products", { params })
    .then((r) => r.data);

export const distributorGetShopProduct = (id: string) =>
  endpointRoute
    .get(`/distributor-shop/products/${id}`)
    .then((r) => r.data);


// ==========================================
// DISTRIBUTOR CART
// ==========================================

export interface DistributorCartItem {
  _id: string;
  product: DistributorShopProduct;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  minimumOrderQuantity: number;
}

export interface DistributorCartResponse {
  success: boolean;
  cart: {
    _id: string | null;
    items: DistributorCartItem[];
    itemCount: number;
    subtotal: number;
  };
}

export const distributorGetCart = () =>
  endpointRoute.get("/distributor/cart").then((r) => r.data);

export const distributorAddToCart = (body: {
  productId: string;
  quantity: number;
}) =>
  endpointRoute.post("/distributor/cart/items", body).then((r) => r.data);

export const distributorUpdateCartItem = (
  productId: string,
  quantity: number
) =>
  endpointRoute
    .patch(`/distributor/cart/items/${productId}`, { quantity })
    .then((r) => r.data);

export const distributorRemoveCartItem = (productId: string) =>
  endpointRoute
    .delete(`/distributor/cart/items/${productId}`)
    .then((r) => r.data);

export const distributorClearCart = () =>
  endpointRoute.delete("/distributor/cart").then((r) => r.data);

// Distributor order and Nomba payment APIs
export const distributorInitializeCheckout = () =>
  endpointRoute
    .post("/distributor/orders/checkout/initialize", {})
    .then((r) => r.data);

export const distributorVerifyPayment = (reference: string) =>
  endpointRoute
    .post("/distributor/orders/checkout/verify", { reference })
    .then((r) => r.data);

export const distributorGetMyOrders = () =>
  endpointRoute.get("/distributor/orders").then((r) => r.data);

export const distributorGetMyOrder = (orderId: string) =>
  endpointRoute.get(`/distributor/orders/${orderId}`).then((r) => r.data);
// ==========================================
// DISTRIBUTOR ORDERS
// ==========================================

export interface DistributorOrderItem {
  product?: string;
  productName: string;
  productCategory?: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface DistributorOrder {
  _id: string;
  paymentReference: string;
  orderedProducts: DistributorOrderItem[];
  subtotal: number;
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus:
    | "pending"
    | "processing"
    | "confirmed"
    | "ready"
    | "shipped"
    | "delivered"
    | "cancelled";
  paidAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface DistributorOrdersResponse {
  success: boolean;
  orders: DistributorOrder[];
}

export interface DistributorOrderResponse {
  success: boolean;
  order: DistributorOrder;
}