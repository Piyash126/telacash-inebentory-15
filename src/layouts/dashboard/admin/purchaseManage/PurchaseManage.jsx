import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
// import "jspdf-autotable";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaFileInvoice, FaPlus, FaTrash } from "react-icons/fa";
import Swal from "sweetalert2";
import useAssets from "../../../../hooks/useAssets";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

export default function PurchaseManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { user } = useContext(AuthContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [items, setItems] = useState([
    { productName: "", assetName: "", unit: "", qty: "", price: "" },
  ]);
  const [assets] = useAssets();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm();

  const watchItems = watch("items") || items;
  const watchTotalPrice = watch("totalPrice") || 0;
  const watchPaymentAmount = watch("paymentAmount") || 0;

  // Fetch Vendors
  const {
    data: vendors = [],
    isLoading: vendorsLoading,
    error: vendorsError,
  } = useQuery({
    queryKey: ["vendors"],
    queryFn: async () => (await axiosPublic.get("/vendors")).data,
  });

  // Fetch Purchases
  const {
    data: purchases = [],
    isLoading: purchasesLoading,
    error: purchasesError,
  } = useQuery({
    queryKey: ["purchases"],
    queryFn: async () => (await axiosPublic.get("/purchases")).data,
  });

  // Calculate total & payment status
  useEffect(() => {
    const total = watchItems.reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
    setValue("totalPrice", total);
    setValue("purchasePrice", total);
  }, [watchItems, setValue]);

  useEffect(() => {
    const total = Number(watchTotalPrice) || 0;
    const payment = Number(watchPaymentAmount) || 0;
    setValue("paymentStatus", payment >= total && total > 0 ? "paid" : "due");
  }, [watchTotalPrice, watchPaymentAmount, setValue]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: async (data) => axiosPublic.post("/purchases", data),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Created!",
        timer: 2000,
        showConfirmButton: false,
      });
      handleCloseModal();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) =>
      axiosPublic.patch(`/purchases/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Updated!",
        timer: 2000,
        showConfirmButton: false,
      });
      handleCloseModal();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => axiosPublic.delete(`/purchases/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(["purchases"]);
      Swal.fire({
        icon: "success",
        title: "Purchase Deleted!",
        timer: 2000,
        showConfirmButton: false,
      });
    },
  });

  // Handlers
  const handleAddItem = () => {
    const newItems = [
      ...items,
      { productName: "", assetName: "", unit: "", qty: "", price: "" },
    ];
    setItems(newItems);
    setValue("items", newItems);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
      setValue("items", newItems);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
    setValue("items", newItems);
  };

  const handleCreate = () => {
    setEditingPurchase(null);
    setItems([
      { productName: "", assetName: "", unit: "", qty: "", price: "" },
    ]);
    reset({
      vendorId: "",
      orderStatus: "ordered",
      purchaseDate: new Date().toISOString().split("T")[0],
      items: [{ productName: "", assetName: "", unit: "", qty: "", price: "" }],
      totalPrice: 0,
      purchasePrice: 0,
      paymentAmount: 0,
      dueAmount: 0,
      note: "",
      paymentStatus: "due",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (purchase) => {
    setEditingPurchase(purchase);
    const purchaseItems = (purchase.items || []).map((it) => ({
      productName: it.productName,
      assetName:
        it.assetName ||
        assets.find((a) => a._id === it.productName)?.name ||
        "",
      unit: it.unit || assets.find((a) => a._id === it.productName)?.unit || "",
      qty: it.qty,
      price: it.price,
    }));
    setItems(
      purchaseItems.length
        ? purchaseItems
        : [{ productName: "", assetName: "", unit: "", qty: "", price: "" }]
    );
    reset({
      vendorId: purchase.vendorId || "",
      orderStatus: purchase.orderStatus || "ordered",
      purchaseDate: purchase.purchaseDate
        ? purchase.purchaseDate.split("T")[0]
        : new Date().toISOString().split("T")[0],
      items: purchaseItems,
      totalPrice: purchase.totalPrice || 0,
      purchasePrice: purchase.purchasePrice || purchase.totalPrice || 0,
      paymentAmount: purchase.paymentAmount || 0,
      dueAmount: purchase.dueAmount || 0,
      note: purchase.note || "",
      paymentStatus: purchase.paymentStatus || "due",
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPurchase(null);
    setItems([
      { productName: "", assetName: "", unit: "", qty: "", price: "" },
    ]);
    reset();
  };

  const handleDelete = (purchase) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to delete this purchase?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) deleteMutation.mutate(purchase._id);
    });
  };

  const onSubmit = (data) => {
    const itemsToUse =
      Array.isArray(data.items) && data.items.length ? data.items : items;
    const formattedItems = itemsToUse
      .filter((item) => item.productName && item.qty && item.price)
      .map((item) => ({
        productName: item.productName,
        assetName: item.assetName,
        unit: item.unit,
        qty: Number(item.qty),
        price: Number(item.price),
      }));

    if (!formattedItems.length) {
      Swal.fire({ icon: "error", title: "Add at least one item" });
      return;
    }

    const totalPrice = Number(data.totalPrice) || 0;
    const paymentAmount = Number(data.paymentAmount) || 0;
    const vendorInfo = vendors.find((v) => v._id === data.vendorId) || {};

    const purchaseData = {
      ...data,
      items: formattedItems,
      totalPrice,
      purchasePrice: Number(data.purchasePrice) || totalPrice,
      paymentAmount,
      dueAmount:
        totalPrice - paymentAmount > 0 ? totalPrice - paymentAmount : 0,
      qty: formattedItems.reduce((sum, item) => sum + item.qty, 0),
      paymentStatus:
        paymentAmount >= totalPrice && totalPrice > 0 ? "paid" : "due",
      createdBy: user?.email || user?.displayName || "unknown",
      vendorPhone: vendorInfo.phone || "-",
      vendorAddress: vendorInfo.address || "-",
    };

    if (editingPurchase) {
      updateMutation.mutate({ id: editingPurchase._id, data: purchaseData });
    } else {
      createMutation.mutate(purchaseData);
    }
  };

  const getVendorName = (purchase) =>
    vendors.find((v) => v._id === purchase.vendorId)?.name || "-";

  const generateInvoicePDF = (purchase) => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // ===== HEADER =====
      doc.setFontSize(18);
      doc.text("PURCHASE INVOICE", 105, 20, { align: "center" });

      doc.setFontSize(11);
      doc.text(`Vendor: ${getVendorName(purchase)}`, 14, 35);
      doc.text(`Phone: ${purchase.vendorPhone || "-"}`, 14, 42);
      doc.text(`Address: ${purchase.vendorAddress || "-"}`, 14, 49);

      doc.text(
        `Purchase Date: ${
          purchase.purchaseDate
            ? new Date(purchase.purchaseDate).toLocaleDateString()
            : "-"
        }`,
        140,
        35
      );

      doc.text(`Created By: ${purchase.createdBy || "-"}`, 140, 42);

      // ===== TABLE DATA =====
      const tableBody = purchase.items.map((item, index) => [
        index + 1,
        item.assetName || item.productName,
        item.unit,
        item.qty,
        item.price,
        item.qty * item.price,
      ]);

      // ✅ CORRECT WAY
      autoTable(doc, {
        startY: 60,
        head: [["#", "Product", "Unit", "Qty", "Price", "Total"]],
        body: tableBody,
        theme: "grid",
        styles: { fontSize: 10 },
        headStyles: { fillColor: [22, 160, 133] },
      });

      const finalY = doc.lastAutoTable.finalY + 10;

      // ===== SUMMARY =====
      doc.setFontSize(12);
      doc.text(`Total Amount: BDT ${purchase.totalPrice}`, 14, finalY);
      doc.text(`Paid Amount: BDT ${purchase.paymentAmount}`, 14, finalY + 7);
      doc.text(`Due Amount: BDT ${purchase.dueAmount}`, 14, finalY + 14);

      // ===== DOWNLOAD =====
      doc.save(`Invoice_${purchase._id}.pdf`);
    } catch (error) {
      console.error("Invoice PDF Error:", error);
      Swal.fire({
        icon: "error",
        title: "Invoice download failed",
        text: error.message,
      });
    }
  };

  if (vendorsLoading || purchasesLoading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  if (vendorsError || purchasesError)
    return <div className="alert alert-error p-6">Error loading data</div>;

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <h2 className="text-2xl font-bold">Purchase Management</h2>
        <button onClick={handleCreate} className="btn btn-primary gap-2">
          <FaPlus /> Add Purchase
        </button>
      </div>

      {/* MOBILE CARD VIEW */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {purchases.length === 0 ? (
          <div className="text-center py-10 bg-base-200 rounded-xl">
            No purchases found
          </div>
        ) : (
          purchases.map((purchase) => (
            <div
              key={purchase._id}
              className="bg-base-100 shadow-md rounded-xl p-4 border"
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg">{getVendorName(purchase)}</h3>
                <span
                  className={`badge ${
                    purchase.orderStatus === "received"
                      ? "badge-success"
                      : "badge-warning"
                  }`}
                >
                  {purchase.orderStatus}
                </span>
              </div>
              <p className="text-sm">
                <span className="font-bold">Products:</span>{" "}
                {purchase.items.map((i) => i.assetName).join(", ")}
              </p>
              <p className="text-sm">
                <span className="font-bold">Date:</span>{" "}
                {purchase.purchaseDate
                  ? new Date(purchase.purchaseDate).toLocaleDateString()
                  : "-"}
              </p>
              <p className="text-sm">
                <span className="font-bold">Phone:</span>{" "}
                {purchase.vendorPhone || "-"}
              </p>
              <p className="text-sm">
                <span className="font-bold">Address:</span>{" "}
                {purchase.vendorAddress || "-"}
              </p>

              <div className="grid grid-cols-2 gap-3 mt-3">
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Total Qty</p>
                  <p className="font-bold">
                    {purchase.items.reduce((sum, i) => sum + i.qty, 0)}
                  </p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Total Price</p>
                  <p className="font-bold">BDT {purchase.totalPrice}</p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Paid</p>
                  <p className="font-bold">BDT {purchase.paymentAmount}</p>
                </div>
                <div className="bg-base-200 p-2 rounded-lg text-center">
                  <p className="text-xs opacity-70">Due</p>
                  <p className="font-bold">BDT {purchase.dueAmount}</p>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => handleEdit(purchase)}
                  className="btn btn-info btn-sm w-full"
                >
                  <FaEdit /> Edit
                </button>
                <button
                  onClick={() => handleDelete(purchase)}
                  className="btn btn-error btn-sm w-full"
                >
                  <FaTrash /> Delete
                </button>
                {/* <button
                  onClick={() => generateInvoicePDF(purchase)}
                  className="btn btn-sm btn-success"
                >
                  <FaFileInvoice />
                </button> */}
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="overflow-x-auto hidden md:block">
        <table className="table table-zebra w-full">
          <thead>
            <tr>
              <th>#</th>
              <th>Vendor</th>
              <th>Products</th>
              <th>Date</th>
              <th>Status</th>
              <th>Qty</th>
              <th>Total Price</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Created By</th>
              <th>Phone</th>
              <th>Address</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr>
                <td colSpan="13" className="text-center py-12">
                  No purchases found
                </td>
              </tr>
            ) : (
              purchases.map((purchase, index) => (
                <tr key={purchase._id}>
                  <td>{index + 1}</td>
                  <td>{getVendorName(purchase)}</td>
                  <td>{purchase.items.map((i) => i.assetName).join(", ")}</td>
                  <td>
                    {purchase.purchaseDate
                      ? new Date(purchase.purchaseDate).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        purchase.orderStatus === "received"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      {purchase.orderStatus}
                    </span>
                  </td>
                  <td>{purchase.items.reduce((sum, i) => sum + i.qty, 0)}</td>
                  <td>BDT {purchase.totalPrice}</td>
                  <td>BDT {purchase.paymentAmount}</td>
                  <td>BDT {purchase.dueAmount}</td>
                  <td className="max-w-[140px] break-words whitespace-normal leading-tight">
                    {purchase.createdBy}
                  </td>
                  <td>{purchase.vendorPhone || "-"}</td>
                  <td>{purchase.vendorAddress || "-"}</td>
                  <td className="flex gap-1 justify-center">
                    <button
                      onClick={() => handleEdit(purchase)}
                      className="btn btn-sm btn-info"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(purchase)}
                      className="btn btn-sm btn-error"
                    >
                      <FaTrash />
                    </button>
                    <button
                      onClick={() => generateInvoicePDF(purchase)}
                      className="btn btn-sm btn-success"
                    >
                      <FaFileInvoice />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {isModalOpen && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
            <form method="dialog">
              <button
                onClick={handleCloseModal}
                className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
              >
                ✕
              </button>
            </form>
            <h3 className="font-bold text-2xl mb-6">
              {editingPurchase ? "Edit Purchase" : "Add New Purchase"}
            </h3>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Vendor and Product ID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Vendor <span className="text-error">*</span>
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      {...register("vendorId", {
                        required: "Vendor is required",
                      })}
                      className={`w-full bg-white border rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                        errors.vendorId
                          ? "border-error focus:ring-error/50"
                          : "border-base-300"
                      }`}
                      disabled={vendorsLoading}
                    >
                      <option value="">Select Vendor</option>
                      {activeVendors.map((vendor) => (
                        <option key={vendor._id} value={vendor._id}>
                          {vendor.name}
                          {vendor.companyName ? ` (${vendor.companyName})` : ""}
                        </option>
                      ))}
                    </select>

                    {/* custom dropdown arrow */}
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      ▼
                    </span>
                  </div>

                  {errors.vendorId && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.vendorId.message}
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Order Status, Purchase Date, Payment Status */}
              <div
                className={`w-full bg-white border rounded-xl p-2 flex flex-col md:flex-row justify-between gap-4 ${
                  errors.vendorId ? "border-error" : "border-base-300"
                }`}
              >
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Order Status <span className="text-error">*</span>
                    </span>
                  </label>
                  <select
                    {...register("orderStatus", {
                      required: "Order status is required",
                    })}
                    className={`select select-bordered w-full bg-white ${
                      errors.orderStatus ? "select-error" : ""
                    }`}
                  >
                    <option value="ordered">Ordered</option>
                    <option value="received">Received</option>
                  </select>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Purchase Date <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="date"
                    {...register("purchaseDate", {
                      required: "Purchase date is required",
                    })}
                    className={`input input-bordered w-full ${
                      errors.purchaseDate ? "input-error" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Items Section */}
              <div className="form-control">
                <div className="flex justify-between items-center mb-2">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Items <span className="text-error">*</span>
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="btn btn-sm btn-primary"
                  >
                    <FaPlus /> Add Item
                  </button>
                </div>
                <div className="space-y-2 border p-4 rounded-lg bg-gray-50">
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-12 gap-2 items-end"
                    >
                      <div className="col-span-4">
                        <select
                          onChange={(e) => {
                            handleItemChange(
                              index,
                              "productName",
                              e.target.value
                            );

                            // set unit
                            const asset = assets.find(
                              (asset) => asset._id === e.target.value
                            );
                            if (asset) {
                              handleItemChange(index, "unit", asset.unit);
                            }
                          }}
                          className="select select-bordered w-full bg-white"
                        >
                          <option value="">Select Product</option>
                          {assets.map((asset) => (
                            <option key={asset._id} value={asset._id}>
                              {asset.productName || asset.name}
                            </option>
                          ))}
                        </select>
                        {/* <input
                          type="text"
                          value={item.productName || ""}
                          onChange={(e) =>
                            handleItemChange(index, "productName", e.target.value)
                          }
                          className="input input-bordered w-full bg-white"
                          placeholder="Product Name"
                          required
                        /> */}
                      </div>
                      <div className="col-span-2">
                        <input
                          type="text"
                          value={item.unit || ""}
                          onChange={(e) =>
                            handleItemChange(index, "unit", e.target.value)
                          }
                          className="input input-bordered w-full bg-white"
                          placeholder="Unit"
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          value={item.qty || ""}
                          onChange={(e) =>
                            handleItemChange(index, "qty", e.target.value)
                          }
                          className="input input-bordered w-full bg-white"
                          placeholder="Qty"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <input
                          type="number"
                          value={item.price || ""}
                          onChange={(e) =>
                            handleItemChange(index, "price", e.target.value)
                          }
                          className="input input-bordered w-full bg-white"
                          placeholder="Price"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                      <div className="col-span-1">
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="btn btn-sm btn-err
                            or"
                          >
                            <FaTimes />
                          </button>
                        )}
                      </div>
                      <div className="col-span-1 text-right">
                        <span className="text-sm font-semibold whitespace-nowrap">
                          BDT{" "}
                          {(
                            (Number(item.qty) || 0) * (Number(item.price) || 0)
                          ).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <input
                  type="hidden"
                  {...register("items", {
                    value: items,
                  })}
                />
              </div>

              {/* Total Price and Purchase Price */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Total Price
                    </span>
                  </label>
                  <input
                    type="number"
                    {...register("totalPrice")}
                    readOnly
                    className="input input-bordered w-full bg-gray-100"
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Purchase Price
                    </span>
                  </label>
                  <input
                    type="number"
                    {...register("purchasePrice")}
                    className="input input-bordered w-full"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              {/* Payment Amount and Due Amount */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">
                      Payment Amount <span className="text-error">*</span>
                    </span>
                  </label>
                  <input
                    type="number"
                    {...register("paymentAmount", {
                      required: "Payment amount is required",
                      min: {
                        value: 0,
                        message: "Payment amount cannot be negative",
                      },
                    })}
                    className={`input input-bordered w-full ${
                      errors.paymentAmount ? "input-error" : ""
                    }`}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    onChange={(e) => {
                      setValue("paymentAmount", e.target.value);
                      // Auto-calculate due amount
                      const totalPrice = Number(watchTotalPrice) || 0;
                      const paymentAmount = Number(e.target.value) || 0;
                      const dueAmount = totalPrice - paymentAmount;
                      setValue("dueAmount", dueAmount > 0 ? dueAmount : 0);
                    }}
                  />
                  {errors.paymentAmount && (
                    <label className="label">
                      <span className="label-text-alt text-error">
                        {errors.paymentAmount.message}
                      </span>
                    </label>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-semibold">Due Amount</span>
                  </label>
                  <input
                    type="number"
                    {...register("dueAmount")}
                    readOnly
                    className="input input-bordered w-full bg-gray-100"
                  />
                  {watchTotalPrice > 0 && (
                    <label className="label">
                      <span className="label-text-alt">
                        {watchPaymentAmount >= watchTotalPrice ? (
                          <span className="text-green-600 font-semibold">
                            Fully Paid
                          </span>
                        ) : (
                          <span className="text-orange-600">
                            ${(watchTotalPrice - watchPaymentAmount).toFixed(2)}{" "}
                            remaining
                          </span>
                        )}
                      </span>
                    </label>
                  )}
                </div>
              </div>

              {/* Payment Status (Auto-calculated, but can be manually overridden) */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">
                    Payment Status <span className="text-error">*</span>
                  </span>
                  <span className="label-text-alt text-gray-500">
                    (Auto-calculated based on payment amount)
                  </span>
                </label>
                <select
                  {...register("paymentStatus", {
                    required: "Payment status is required",
                  })}
                  className={`select select-bordered w-full bg-white ${
                    errors.paymentStatus ? "select-error" : ""
                  }`}
                >
                  <option value="paid">Paid</option>
                  <option value="due">Due</option>
                </select>
                {watchTotalPrice > 0 && (
                  <label className="label">
                    <span className="label-text-alt">
                      {watchPaymentAmount >= watchTotalPrice ? (
                        <span className="text-green-600">
                          ✓ Payment amount covers total price
                        </span>
                      ) : (
                        <span className="text-orange-600">
                          ⚠ Payment amount is less than total price
                        </span>
                      )}
                    </span>
                  </label>
                )}
              </div>

              {/* Note */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-semibold">Note</span>
                </label>
                <textarea
                  {...register("note")}
                  className="textarea textarea-bordered w-full"
                  placeholder="Additional notes..."
                  rows="3"
                ></textarea>
              </div>

              {/* Modal Actions */}
              <div className="modal-action mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    createMutation.isPending || updateMutation.isPending
                  }
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <>
                      <span className="loading loading-spinner"></span>
                      Saving...
                    </>
                  ) : editingPurchase ? (
                    <>
                      <FaEdit /> Update Purchase
                    </>
                  ) : (
                    <>
                      <FaPlus /> Create Purchase
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={handleCloseModal}>close</button>
          </form>
        </dialog>
      )}
    </div>
  );
}
