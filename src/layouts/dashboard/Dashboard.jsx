import { useQueryClient } from "@tanstack/react-query"; // 👈 Added
import { useContext, useEffect, useState } from "react";
import {
  FaChevronRight,
  FaClipboardList,
  FaCogs,
  FaHome,
  FaPhoneAlt,
  FaSignInAlt,
  FaSignOutAlt,
  FaUserCog,
  FaUsers,
} from "react-icons/fa";
import { FaCompassDrafting } from "react-icons/fa6";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import useAdmin from "../../hooks/useAdmin";
import useAssets from "../../hooks/useAssets";
import { AuthContext } from "../../providers/AuthProvider";

const Dashboard = () => {
  const { user, logOut } = useContext(AuthContext);
  const [assets] = useAssets();
  const [isOpen, setIsOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState(null);
  const navigate = useNavigate();
  const [isAdmin] = useAdmin();

  // 👇 React Query Client Added
  const queryClient = useQueryClient();

  console.log(isAdmin);

  // 🔹 Splash screen state
  const [showSplash, setShowSplash] = useState(true);

  // 🔹 Hide splash after 2.5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // 🟢 ক্যাটাগরি অনুযায়ী সাবক্যাটাগরি গ্রুপ করা
  const groupedCategories = assets.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = new Set();
    acc[item.category].add(item.subcategory);
    return acc;
  }, {});

  const categories = Object.keys(groupedCategories);

  // 👇 FIXED: Logout + React Query Cache Clear
  const handleLogout = () => {
    logOut()
      .then(() => {
        queryClient.clear(); // 👈 Clears stale admin/user cache
        navigate("/");
      })
      .catch(() => navigate("/"));
  };

  // 🔹 যদি splash দেখাতে হয়
  if (showSplash) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white text-center animate-fade-in">
        <h1 className="text-5xl font-extrabold mb-3">🏦 Telecash</h1>
        <p className="text-2xl font-semibold tracking-wide">
          Welcome to Inventory
        </p>
      </div>
    );
  }

  // 🔹 Main Dashboard
  return (
    <div className="flex min-h-screen bg-base-200 overflow-visible relative">
      {/* 🧭 Sidebar */}
      <div className="w-64 bg-gradient-to-r from-[#0078C1] to-[#E91E63] text-white flex flex-col p-4 overflow-visible relative z-[1000]">
        <h2 className="text-2xl font-bold text-center mb-6">
          🏦 Telecash Assets
        </h2>

        {isAdmin ? (
          <nav className="flex-1 overflow-visible">
            <ul className="menu space-y-1 overflow-visible relative">
              <li>
                <NavLink
                  to="/dashboard/overview"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaHome /> Dashboard Overview
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/category-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaClipboardList /> Category Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/subcategory-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaClipboardList /> Subcategory Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/brand-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaClipboardList /> Brand Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/assets-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> Assets Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/purchaseManage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaUsers /> Purchase Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/assetsRequestHandle"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> AssetsRequestHandle
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/vendor-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> Vendor Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/user-manage"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaUserCog /> User Manage
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/settings"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCogs /> Settings
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/contact"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaPhoneAlt /> Contact / Helpdesk
                </NavLink>
              </li>
            </ul>
          </nav>
        ) : (
          <nav className="flex-1 overflow-visible">
            <ul className="menu space-y-1 overflow-visible relative">
              <li>
                <NavLink
                  to="/dashboard/overview"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaHome /> Dashboard Overview
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/my-assets-requests"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> My Assets
                </NavLink>
              </li>

              <li className="relative overflow-visible">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="flex items-center gap-2 hover:bg-orange-600 rounded-lg px-3 py-2 w-full text-left text-white transition-all duration-200"
                >
                  <FaClipboardList /> Asset Categories
                </button>

                {isOpen && (
                  <ul className="absolute left-0 top-full mt-1 w-56 bg-white/90 backdrop-blur-md border border-gray-200 rounded-xl shadow-2xl z-[9999] overflow-visible">
                    {categories.map((cat, index) => (
                      <li
                        key={index}
                        className="relative group overflow-visible"
                        onMouseEnter={() => setOpenCategory(cat)}
                        onMouseLeave={() => setOpenCategory(null)}
                      >
                        <div className="flex items-center justify-between px-4 py-2 hover:bg-orange-100/80 cursor-pointer transition-colors">
                          <span className="text-gray-800 font-medium">
                            {cat}
                          </span>
                          {groupedCategories[cat].size > 0 && (
                            <FaChevronRight className="text-gray-500 text-sm" />
                          )}
                        </div>

                        {openCategory === cat && (
                          <ul className="absolute left-40 top-0 w-56 bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl shadow-xl z-[9999] transition-all duration-200 overflow-visible">
                            {[...groupedCategories[cat]].map((subcat, i) => (
                              <li key={i}>
                                <NavLink
                                  to={`/dashboard/categories/${cat}/${subcat}`}
                                  className="block px-4 py-2 text-gray-700 hover:bg-orange-100/80 transition-colors"
                                >
                                  {subcat}
                                </NavLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              <li>
                <NavLink
                  to="/dashboard/myProfile"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> My Profile
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/assetReplacementRequest"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCompassDrafting /> Asset Replacement Request
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/assetAccountability"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaUsers /> Asset Accountability
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/settings"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaCogs /> Settings
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/contact"
                  className="hover:bg-orange-600 rounded-lg"
                >
                  <FaPhoneAlt /> Contact / Helpdesk
                </NavLink>
              </li>
            </ul>
          </nav>
        )}

        {/* 🔻 Logout / Login */}
        {user ? (
          <div className="mt-auto">
            <hr className="border-orange-400 my-3" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-white hover:bg-orange-600 px-3 py-2 rounded-lg w-full text-left"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        ) : (
          <li>
            <Link
              to="/"
              className="flex items-center gap-2 text-white hover:bg-orange-600 px-3 py-2 rounded-lg"
            >
              <FaSignInAlt /> Login
            </Link>
          </li>
        )}
      </div>

      {/* 🧾 Main Content */}
      <div className="flex-1 p-6 bg-white overflow-visible relative z-[1]">
        <Outlet />
      </div>
    </div>
  );
};

export default Dashboard;
