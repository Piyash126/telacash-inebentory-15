import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";
import { AuthContext } from "../../../../providers/AuthProvider";

export default function AssetsManage() {
  const axiosPublic = useAxiosPublic();
  const { user } = useContext(AuthContext);

  // Fetch user's asset requests
  const {
    data: requests = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["userAssetRequests", user?.email],
    queryFn: async () => {
      if (!user?.email) {
        return [];
      }
      const res = await axiosPublic.get(`/assets-request/user/${user.email}`);
      return res.data;
    },
    enabled: !!user?.email, // Only fetch when user email is available
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="alert alert-error">
          <span>Error loading your asset requests: {error.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Asset Requests</h2>
        <button
          onClick={() => refetch()}
          className="btn btn-sm btn-outline"
        >
          Refresh
        </button>
      </div>

      {/* Requests Table */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Request Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-lg font-semibold text-base-content/70">
                          No asset requests found
                        </p>
                        <p className="text-sm text-base-content/50">
                          You haven't submitted any asset requests yet
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  requests.map((request, index) => (
                    <tr key={request._id} className="hover">
                      <th className="font-bold">{index + 1}</th>
                      <td className="font-semibold">
                        {request.productName || "N/A"}
                      </td>
                      <td>
                        <span className="badge badge-lg badge-info">
                          {request.quantity || 0}
                        </span>
                      </td>
                      <td>
                        <div className="max-w-xs">
                          <p className="truncate tooltip" data-tip={request.message || ""}>
                            {request.message || "-"}
                          </p>
                        </div>
                      </td>
                      <td>
                        <div
                          className={`badge badge-lg ${
                            request.status === "approved"
                              ? "badge-success"
                              : request.status === "rejected"
                              ? "badge-error"
                              : "badge-warning"
                          }`}
                        >
                          {request.status || "pending"}
                        </div>
                      </td>
                      <td>
                        {request.requestDate
                          ? new Date(request.requestDate).toLocaleString()
                          : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {requests.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="card bg-base-100 shadow-md">
            <div className="card-body">
              <h3 className="text-sm font-semibold text-gray-600">Total Requests</h3>
              <p className="text-2xl font-bold text-gray-800">{requests.length}</p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-md">
            <div className="card-body">
              <h3 className="text-sm font-semibold text-gray-600">Approved</h3>
              <p className="text-2xl font-bold text-green-600">
                {requests.filter((r) => r.status === "approved").length}
              </p>
            </div>
          </div>
          <div className="card bg-base-100 shadow-md">
            <div className="card-body">
              <h3 className="text-sm font-semibold text-gray-600">Pending</h3>
              <p className="text-2xl font-bold text-yellow-600">
                {requests.filter((r) => r.status === "pending").length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

