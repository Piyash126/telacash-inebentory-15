import { useEffect, useState } from "react";
import { FaClipboardList } from "react-icons/fa";
import useAssets from "../../../hooks/useAssets";
import useAxiosPublic from "../../../hooks/useAxiosPublic";

const DashboardOverview = () => {
  const axiosPublic = useAxiosPublic();

  // Assets
  const [assets] = useAssets();

  // Summary from API
  const [summary, setSummary] = useState({
    totalQuantity: 0,
    approvedCount: 0,
    pendingCount: 0,
    totalPurchasePrice: 0,
    totalDueAmount: 0,
  });

  // Fetch Summary Data from /dashboard-statics
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await axiosPublic.get("/dashboard-statics");
        console.log("Summary:", res.data);
        setSummary(res.data);
      } catch (err) {
        console.error("Dashboard summary load error:", err);
      }
    };
    fetchSummary();
  }, [axiosPublic]);

  const getCategoryCount = (categoryName) =>
    assets.filter((item) => item.category === categoryName).length;

  return (
    <div className="p-6 bg-base-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-6 text-gray-700">
        📊 Dashboard Overview
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        {/* Your existing category cards */}
        {/* ... (unchanged code above) ... */}

        {/* Total Quantity */}
        <div className="card bg-indigo-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-indigo-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Total Quantity
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {summary.totalQuantity}
            </p>
          </div>
        </div>

        {/* Approved Count */}
        <div className="card bg-teal-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-teal-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Approved Requests
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {summary.approvedCount}
            </p>
          </div>
        </div>

        {/* Pending Count */}
        <div className="card bg-red-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-red-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Pending Requests
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {summary.pendingCount}
            </p>
          </div>
        </div>

        {/* Total Purchase Price */}
        <div className="card bg-cyan-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-cyan-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">
              Total Purchase Price
            </h3>
            <p className="text-2xl font-bold text-gray-800">
              {summary.totalPurchasePrice} Tk
            </p>
          </div>
        </div>

        {/* Total Due Amount */}
        <div className="card bg-rose-100 shadow-md hover:shadow-lg transition-all duration-200">
          <div className="card-body flex flex-col items-center text-center">
            <FaClipboardList className="text-4xl text-rose-600 mb-2" />
            <h3 className="font-semibold text-lg text-gray-700">Total Due</h3>
            <p className="text-2xl font-bold text-gray-800">
              {summary.totalDueAmount} Tk
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
