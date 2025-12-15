// FULL UPDATED COMPONENT WITH EDITABLE PRODUCT ID FIELD

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaPlus } from "react-icons/fa";
import Swal from "sweetalert2";
import useAssets from "../../../../hooks/useAssets";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

const AssetsRequestHandle = () => {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const userLimit = 10;

  const [assets] = useAssets();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: { quantity: 1, customProductId: "" } });

  const backendURL =
    import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  // Fetch Users
  const { data: usersData = {}, isLoading: usersLoading } = useQuery({
    queryKey: ["users", userPage],
    queryFn: async () => {
      const res = await axiosPublic.get(
        `/users?page=${userPage}&limit=${userLimit}`
      );
      return res.data;
    },
    keepPreviousData: true,
    enabled: isModalOpen,
  });

  const users = usersData.users || [];

  // Fetch Asset Requests
  const fetchRequests = async () => {
    try {
      const res = await axiosPublic.get("/assets-request");
      setRequests(res.data || []);
    } catch {
      setError("Failed to load asset requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Status Change
  const handleStatusChange = async (id, newStatus) => {
    const confirm = await Swal.fire({
      title: `Confirm ${newStatus}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Confirm",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await axiosPublic.patch(`/assets-request/status/${id}`, {
        status: newStatus,
        updatedBy: user?.email,
        approvedBy: user?.email,
      });

      if (res.data.modifiedCount > 0) {
        Swal.fire({
          icon: "success",
          title: `Request ${newStatus}!`,
          timer: 1200,
          showConfirmButton: false,
        });

        setRequests(
          requests.map((req) =>
            req._id === id
              ? {
                  ...req,
                  status: newStatus,
                  approvedByName: user?.name || user?.email,
                }
              : req
          )
        );
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Action Failed",
        text: error.response?.data?.message || "Something went wrong!",
      });
    }
  };

  // SEND ASSETS MUTATION
  const sendAssetsMutation = useMutation({
    mutationFn: async (data) => {
      const selectedAsset = assets.find(
        (asset) => asset._id.toString() === data.productId
      );

      if (!selectedAsset) throw new Error("Selected asset not found");

      const requestData = {
        productId: data.customProductId,
        productName:
          selectedAsset.productName || selectedAsset.name || "Unnamed Asset",
        quantity: Number(data.quantity),
        message: data.message || "",
        userEmail: data.userEmail,
        status: "approved",
        requestDate: new Date().toISOString(),
        approvedBy: user?.email,
        sentByAdmin: true,
        stock: selectedAsset.quantity || 0,
        assetName:
          selectedAsset.productName || selectedAsset.name || "Unnamed Asset",
        sentDate: new Date().toISOString(),
      };

      return axiosPublic
        .post("/assets-request/admin/create-and-approve", requestData)
        .then((res) => res.data);
    },

    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Assets Sent!",
        timer: 1500,
        showConfirmButton: false,
      });
      handleCloseModal();
      fetchRequests();
    },

    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Failed to Send Assets",
        text: error.response?.data?.message || error.message,
      });
    },
  });

  const onSendAssets = (data) => sendAssetsMutation.mutate(data);

  // Modal control
  const handleOpenModal = () => {
    setIsModalOpen(true);
    reset({ quantity: 1, customProductId: "" });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    reset({ quantity: 1, customProductId: "" });
    setUserPage(1);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Asset Requests</h2>
        <button onClick={handleOpenModal} className="btn btn-primary gap-2">
          <FaPlus /> Send Assets to User
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="table-auto w-full border border-gray-300">
          <thead>
            <tr className="bg-gray-100 text-sm">
              <th className="border p-2">User</th>
              <th className="border p-2">Asset Name</th>
              <th className="border p-2">Quantity</th>
              <th className="border p-2">Message</th>
              <th className="border p-2">Approved By</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Date</th>
              <th className="border p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => {
              const u = req.userInfo || {};
              const userImg = u.photoPath
                ? `${backendURL}/uploads/${u.photoPath}`
                : u.photoURL || "https://via.placeholder.com/40";

              return (
                <tr key={req._id} className="hover:bg-gray-50 text-center">
                  <td className="border p-2 flex items-center gap-2">
                    <img
                      src={userImg}
                      className="w-10 h-10 rounded-full border"
                    />
                    <span>{u.name || req.userEmail}</span>
                  </td>

                  <td className="border p-2">
                    {req.productName || req.assetName || "N/A"} <br />
                    {req?.productId || ""}
                  </td>

                  <td className="border p-2">{req.quantity}</td>
                  <td className="border p-2">
                    {req.message?.trim() || "No Message"}
                  </td>

                  <td className="border p-2">
                    {req?.approvedByInfo?.name || "N/A"}
                  </td>

                  <td
                    className={`border p-2 capitalize font-semibold ${
                      req.status === "approved"
                        ? "text-green-600"
                        : req.status === "rejected"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {req.status}
                  </td>

                  <td className="border p-2">
                    {req.sentDate
                      ? new Date(req.sentDate).toLocaleString()
                      : new Date(req.requestDate).toLocaleString()}
                  </td>

                  <td className="border p-2">
                    <select
                      className="select select-bordered select-sm bg-gray-100"
                      value={req.status}
                      onChange={(e) =>
                        handleStatusChange(req._id, e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approve</option>
                      <option value="rejected">Reject</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={handleCloseModal}
              className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold mb-4">Send Assets to User</h3>

            <form onSubmit={handleSubmit(onSendAssets)} className="space-y-4">
              {/* Select User */}
              <div>
                <label className="block mb-1 font-medium">Select User</label>
                <select
                  className="select select-bordered w-full"
                  {...register("userEmail", { required: true })}
                >
                  <option value="">Select User</option>
                  {users.map((u) => (
                    <option key={u._id} value={u.email}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
                {errors.userEmail && (
                  <p className="text-red-500">User is required</p>
                )}
              </div>

              {/* Select Asset */}
              <div>
                <label className="block mb-1 font-medium">Select Asset</label>
                <select
                  className="select select-bordered w-full"
                  {...register("productId", { required: true })}
                >
                  <option value="">Select Asset</option>
                  {assets.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.productName || a.name} (Stock: {a.quantity})
                    </option>
                  ))}
                </select>
                {errors.productId && (
                  <p className="text-red-500">Asset is required</p>
                )}
              </div>

              {/* NEW FIELD — Editable Product ID */}
              <div>
                <label className="block mb-1 font-medium">Product ID</label>
                <input
                  type="text"
                  className="input input-bordered w-full"
                  {...register("customProductId", { required: true })}
                  placeholder="Add product id"
                />
                {errors.customProductId && (
                  <p className="text-red-500">Product id is required</p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label className="block mb-1 font-medium">Quantity</label>
                <input
                  type="number"
                  className="input input-bordered w-full"
                  {...register("quantity", { required: true, min: 1 })}
                  defaultValue={1}
                />
              </div>

              {/* Message */}
              <div>
                <label className="block mb-1 font-medium">Message</label>
                <textarea
                  className="textarea textarea-bordered w-full"
                  {...register("message")}
                />
              </div>

              <button type="submit" className="btn btn-primary w-full">
                Send Assets
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetsRequestHandle;
