"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  adminCreateDistributorProduct,
  adminDeleteDistributorProduct,
  adminGetDistributorProducts,
  adminUpdateDistributorProduct,
  adminUpdateDistributorProductStatus,
  DistributorProduct,
} from "@/lib/adminApi";
import { formatCurrency } from "@/lib/utils";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Package,
  Loader2,
  Eye,
  EyeOff,
  ImagePlus,
  Boxes,
} from "lucide-react";

const CATEGORIES = [
  "Interior",
  "Exterior",
  "Primer/Undercoat",
  "Textured",
  "Waterproof",
  "Anti-Rust",
  "Floor Coating",
  "Other",
];

const inputClass =
  "w-full rounded-xl border border-brand-border bg-brand-surface px-3.5 py-3 text-sm text-white outline-none transition focus:border-brand-accent";

function ProductForm({
  product,
  onClose,
}: {
  product: DistributorProduct | null;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const isEdit = Boolean(product);

  const [productName, setProductName] = useState(product?.productName ?? "");
  const [productCategory, setProductCategory] = useState(
    product?.productCategory ?? "Interior"
  );
  const [description, setDescription] = useState(
    product?.description ?? ""
  );
  const [wholesalePrice, setWholesalePrice] = useState(
    String(product?.wholesalePrice ?? "")
  );
  const [minimumOrderQuantity, setMinimumOrderQuantity] = useState(
    String(product?.minimumOrderQuantity ?? 1)
  );
  const [stockAvailability, setStockAvailability] = useState<
    "available" | "out_of_stock"
  >(product?.stockAvailability ?? "available");

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const mutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();

      fd.append("productName", productName.trim());
      fd.append("productCategory", productCategory);
      fd.append("description", description.trim());
      fd.append("wholesalePrice", wholesalePrice);
      fd.append("minimumOrderQuantity", minimumOrderQuantity);
      fd.append("stockAvailability", stockAvailability);

      files.forEach((file) => {
        fd.append("productImages", file);
      });

      return isEdit
        ? adminUpdateDistributorProduct(product!._id, fd)
        : adminCreateDistributorProduct(fd);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["distributor-products"] });
      toast.success(isEdit ? "Distributor product updated" : "Distributor product created");
      onClose();
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Unable to save distributor product."
      );
    },
  });

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files || []);

    if (!selected.length) return;

    if (selected.some((file) => !file.type.startsWith("image/"))) {
      toast.error("Please select image files only.");
      event.target.value = "";
      return;
    }

    if (selected.some((file) => file.size > 15 * 1024 * 1024)) {
      toast.error("Each image must be 15MB or smaller.");
      event.target.value = "";
      return;
    }

    const remaining = 5 - (product?.productImages?.length || 0);

    if (isEdit && selected.length > remaining) {
      toast.error(
        `You can add ${Math.max(0, remaining)} more image(s). Existing images are retained.`
      );
      event.target.value = "";
      return;
    }

    if (!isEdit && selected.length > 5) {
      toast.error("You can upload a maximum of five images.");
      event.target.value = "";
      return;
    }

    setFiles(selected);
    setPreviews(selected.map((file) => URL.createObjectURL(file)));
    event.target.value = "";
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!productName.trim()) {
      toast.error("Enter the product name.");
      return;
    }

    if (!productCategory) {
      toast.error("Select a product category.");
      return;
    }

    const price = Number(wholesalePrice);
    const minimum = Number(minimumOrderQuantity);

    if (!wholesalePrice || !Number.isFinite(price) || price < 0) {
      toast.error("Enter a valid wholesale price.");
      return;
    }

    if (
      !minimumOrderQuantity ||
      !Number.isInteger(minimum) ||
      minimum < 1
    ) {
      toast.error("Minimum order quantity must be a whole number of at least 1.");
      return;
    }

    if (!isEdit && files.length === 0) {
      toast.error("Upload at least one product image.");
      return;
    }

    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-brand-border px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-white">
              {isEdit ? "Edit Distributor Product" : "Add Distributor Product"}
            </h2>
            <p className="mt-1 text-xs text-brand-mid">
              This product belongs exclusively to the distributor catalogue.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-brand-mid transition hover:bg-brand-surface hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submit} className="overflow-y-auto px-5 py-5 sm:px-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Product Name *
              </label>
              <input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Enter product name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Product Category *
              </label>
              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Wholesale Price (₦) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                placeholder="Enter distributor price"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Minimum Order Quantity *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={minimumOrderQuantity}
                onChange={(e) => setMinimumOrderQuantity(e.target.value)}
                className={inputClass}
                required
              />
              <p className="mt-1.5 text-[11px] text-brand-mid">
                Distributors must order at least this quantity.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Stock Availability
              </label>
              <select
                value={stockAvailability}
                onChange={(e) =>
                  setStockAvailability(
                    e.target.value as "available" | "out_of_stock"
                  )
                }
                className={inputClass}
              >
                <option value="available">Available</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Product Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Describe the product, its features and specifications..."
                className={`${inputClass} resize-y`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-brand-lt-gray">
                Product Images {!isEdit && "*"}
              </label>

              {product?.productImages?.length ? (
                <div className="mb-3">
                  <p className="mb-2 text-[11px] text-brand-mid">
                    Existing images (these will be retained when you edit):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.productImages.map((image, index) => (
                      <img
                        key={`${image.url}-${index}`}
                        src={image.url}
                        alt={`${product.productName} ${index + 1}`}
                        className="h-20 w-20 rounded-lg border border-brand-border object-cover"
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-surface/50 px-4 py-7 text-center transition hover:border-brand-accent">
                <ImagePlus size={26} className="mb-2 text-brand-accent" />
                <span className="text-sm font-semibold text-white">
                  Select product images
                </span>
                <span className="mt-1 text-[11px] text-brand-mid">
                  {isEdit
                    ? "Add new images. Existing images will remain."
                    : "Upload up to 5 images, maximum 15MB each."}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFiles}
                  className="hidden"
                />
              </label>

              {previews.length > 0 && (
                <div className="mt-3">
                  <p className="mb-2 text-[11px] text-brand-mid">
                    New images selected:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previews.map((preview, index) => (
                      <img
                        key={preview}
                        src={preview}
                        alt={`New product image ${index + 1}`}
                        className="h-20 w-20 rounded-lg border border-brand-border object-cover"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-brand-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-brand-border px-5 py-3 text-sm font-semibold text-brand-lt-gray transition hover:bg-brand-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex items-center justify-center gap-2 rounded-xl bg-brand-accent px-6 py-3 text-sm font-bold text-brand-black transition hover:brightness-110 disabled:opacity-60"
            >
              {mutation.isPending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Upload size={17} />
              )}
              {mutation.isPending
                ? "Saving..."
                : isEdit
                  ? "Save Changes"
                  : "Create Distributor Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DistributorProductsPage() {
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<DistributorProduct | null>(null);

  const queryParams = useMemo(
    () => ({
      page: 1,
      limit: 100,
      search: search.trim() || undefined,
      status:
        statusFilter === "all"
          ? undefined
          : (statusFilter as "active" | "inactive"),
      stockAvailability:
        stockFilter === "all"
          ? undefined
          : (stockFilter as "available" | "out_of_stock"),
    }),
    [search, statusFilter, stockFilter]
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: ["distributor-products", queryParams],
    queryFn: () => adminGetDistributorProducts(queryParams),
  });

  const products: DistributorProduct[] = data?.products ?? [];

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      active,
    }: {
      id: string;
      active: boolean;
    }) => adminUpdateDistributorProductStatus(id, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["distributor-products"] });
      toast.success("Product visibility updated.");
    },
    onError: () => toast.error("Unable to update product visibility."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminDeleteDistributorProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["distributor-products"] });
      toast.success("Distributor product deleted.");
    },
    onError: () => toast.error("Unable to delete distributor product."),
  });

  const openEdit = (product: DistributorProduct) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const openCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingProduct(null);
  };

  const activeCount = products.filter((p) => p.isActive).length;
  const outOfStockCount = products.filter(
    (p) => p.stockAvailability === "out_of_stock"
  ).length;

  return (
    <div className="min-w-0 space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-accent">
            <Boxes size={15} />
            Wholesale catalogue management
          </div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Distributor Products
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-brand-mid">
            Manage the products and wholesale prices available exclusively to approved distributors.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-accent px-5 py-3 text-sm font-bold text-brand-black transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Distributor Product
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-border bg-brand-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-brand-mid">Products displayed</span>
            <Package size={18} className="text-brand-accent" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{products.length}</p>
          <p className="mt-1 text-[11px] text-brand-mid">
            Matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-brand-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-brand-mid">Published products</span>
            <Eye size={18} className="text-green-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{activeCount}</p>
          <p className="mt-1 text-[11px] text-brand-mid">
            Visible in distributor catalogue
          </p>
        </div>

        <div className="rounded-2xl border border-brand-border bg-brand-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-brand-mid">Out of stock</span>
            <Boxes size={18} className="text-red-400" />
          </div>
          <p className="mt-3 text-2xl font-bold text-white">{outOfStockCount}</p>
          <p className="mt-1 text-[11px] text-brand-mid">
            Products marked unavailable
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-card p-4 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-mid"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search distributor products..."
            className={`${inputClass} pl-10`}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${inputClass} sm:w-44`}
        >
          <option value="all">All publication status</option>
          <option value="active">Published</option>
          <option value="inactive">Unpublished</option>
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className={`${inputClass} sm:w-44`}
        >
          <option value="all">All stock status</option>
          <option value="available">Available</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-brand-border bg-brand-card">
          <Loader2 size={28} className="animate-spin text-brand-accent" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/20 bg-brand-card p-10 text-center">
          <p className="text-sm font-semibold text-red-400">
            Could not load distributor products.
          </p>
          <button
            onClick={() =>
              qc.invalidateQueries({ queryKey: ["distributor-products"] })
            }
            className="mt-3 text-xs font-semibold text-brand-accent"
          >
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-brand-border bg-brand-card px-5 py-16 text-center">
          <Package size={34} className="mx-auto text-brand-mid" />
          <h3 className="mt-4 text-base font-bold text-white">
            No distributor products found
          </h3>
          <p className="mt-2 text-xs text-brand-mid">
            Add a product to start building your private distributor catalogue.
          </p>
          <button
            onClick={openCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-accent px-5 py-3 text-xs font-bold text-brand-black"
          >
            <Plus size={16} />
            Add First Product
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <div
              key={product._id}
              className="group overflow-hidden rounded-2xl border border-brand-border bg-brand-card transition hover:border-brand-accent/40"
            >
              <div className="relative h-48 overflow-hidden bg-brand-surface">
                {product.productImages?.[0]?.url ? (
                  <img
                    src={product.productImages[0].url}
                    alt={product.productName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-brand-mid">
                    <ImagePlus size={34} />
                  </div>
                )}

                <span
                  className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold ${
                    product.isActive
                      ? "bg-green-500/90 text-white"
                      : "bg-gray-700/90 text-white"
                  }`}
                >
                  {product.isActive ? "PUBLISHED" : "UNPUBLISHED"}
                </span>

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold ${
                    product.stockAvailability === "available"
                      ? "bg-emerald-500/90 text-white"
                      : "bg-red-500/90 text-white"
                  }`}
                >
                  {product.stockAvailability === "available"
                    ? "AVAILABLE"
                    : "OUT OF STOCK"}
                </span>

                {product.productImages?.length > 1 && (
                  <span className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-2 py-1 text-[10px] text-white">
                    {product.productImages.length} images
                  </span>
                )}
              </div>

              <div className="space-y-4 p-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-accent">
                    {product.productCategory}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-base font-bold text-white">
                    {product.productName}
                  </h3>
                  {product.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-brand-mid">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-brand-border bg-brand-surface p-3">
                  <p className="text-[10px] text-brand-mid">
                    Distributor wholesale price
                  </p>
                  <p className="mt-1 text-xl font-bold text-brand-accent">
                    {formatCurrency(product.wholesalePrice)}
                  </p>
                  <p className="mt-1 text-[10px] text-brand-mid">
                    Minimum order: {product.minimumOrderQuantity} unit(s)
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => openEdit(product)}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-brand-border px-2 py-2.5 text-[11px] font-semibold text-white transition hover:border-brand-accent hover:text-brand-accent"
                  >
                    <Pencil size={13} />
                    Edit
                  </button>

                  <button
                    disabled={statusMutation.isPending}
                    onClick={() =>
                      statusMutation.mutate({
                        id: product._id,
                        active: !product.isActive,
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-brand-border px-2 py-2.5 text-[11px] font-semibold text-white transition hover:border-brand-accent hover:text-brand-accent disabled:opacity-50"
                  >
                    {product.isActive ? (
                      <EyeOff size={13} />
                    ) : (
                      <Eye size={13} />
                    )}
                    {product.isActive ? "Hide" : "Publish"}
                  </button>

                  <button
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Delete "${product.productName}" permanently?`
                        )
                      ) {
                        deleteMutation.mutate(product._id);
                      }
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-red-500/20 px-2 py-2.5 text-[11px] font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {formOpen && (
        <ProductForm
          key={editingProduct?._id ?? "new-distributor-product"}
          product={editingProduct}
          onClose={closeForm}
        />
      )}
    </div>
  );
}
