// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { useContext, useState } from "react";
// import { useForm } from "react-hook-form";
// import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
// import Swal from "sweetalert2";
// import useAxiosPublic from "../../../../hooks/useAxiosPublic";
// import { AuthContext } from "../../../../providers/AuthProvider";
// import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
// import { app } from "../../../../firebase/firebase.config";
// export default function UserManage() {
//   const axiosPublic = useAxiosPublic();
//   const { createUser } = useContext(AuthContext);

//   const queryClient = useQueryClient();
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editingUser, setEditingUser] = useState(null);
//   const [page, setPage] = useState(1);
//   const limit = 5;

//   const { register, handleSubmit, reset } = useForm();

//   // Fetch Users with Pagination
//   const { data: usersData = {}, isLoading } = useQuery({
//     queryKey: ["users", page],
//     queryFn: async () => {
//       const res = await axiosPublic.get(`/users?page=${page}&limit=${limit}`);
//       return res.data; // { users: [], total: number }
//     },
//     keepPreviousData: true,
//   });

//   const users = usersData.users || [];
//   const totalUsers = usersData.total || 0;
//   const totalPages = Math.ceil(totalUsers / limit);
//   const auth = getAuth(app);
//   // Create Mutation
//   const createMutation = useMutation({
//     mutationFn: async (data) =>
//       axiosPublic.post("/users", data).then((res) => res.data),

//     onSuccess: async () => {
//        queryClient.invalidateQueries(["users"]);
//       Swal.fire({
//         icon: "success",
//         title: "User Created!",
//         showConfirmButton: false,
//         timer: 2000,
//       });
//       handleCloseModal();
//     },
//   });

//   // Update Mutation
//   const updateMutation = useMutation({
//     mutationFn: async ({ id, data }) =>
//       axiosPublic.patch(`/users/${id}`, data).then((res) => res.data),
//     onSuccess: () => {
//       queryClient.invalidateQueries(["users"]);
//       Swal.fire({
//         icon: "success",
//         title: "User Updated!",
//         showConfirmButton: false,
//         timer: 2000,
//       });
//       handleCloseModal();
//     },
//   });

//   // Delete Mutation
//   const deleteMutation = useMutation({
//     mutationFn: async (id) =>
//       axiosPublic.delete(`/users/${id}`).then((res) => res.data),
//     onSuccess: () => {
//       queryClient.invalidateQueries(["users"]);
//       Swal.fire({
//         icon: "success",
//         title: "User Deleted!",
//         showConfirmButton: false,
//         timer: 1500,
//       });
//     },
//   });

//   const onSubmit = async (data) => {
//     if (!data.password) delete data.password; // Only send password if filled
//     if (editingUser) {
//       updateMutation.mutate({ id: editingUser._id, data });
//     } else {
//       createMutation.mutate(data);

//     }
//   };

//   const handleCreate = () => {
//     setEditingUser(null);
//     reset();
//     setIsModalOpen(true);
//   };

//   const handleEdit = (user) => {
//     setEditingUser(user);
//     reset({ ...user, password: "" }); // blank password on edit
//     setIsModalOpen(true);
//   };

//   const handleDelete = (user) => {
//     Swal.fire({
//       title: "Are you sure?",
//       text: `Delete user "${user.name}"?`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#d33",
//       confirmButtonText: "Yes, delete!",
//     }).then((result) => {
//       if (result.isConfirmed) deleteMutation.mutate(user._id);
//     });
//   };

//   const handleCloseModal = () => {
//     setIsModalOpen(false);
//     setEditingUser(null);
//     reset();
//   };

//   if (isLoading)
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         {" "}
//         <span className="loading loading-spinner loading-lg"></span>{" "}
//       </div>
//     );

//   return (
//     <div className="p-6">
//       {" "}
//       <div className="flex justify-between items-center mb-6">
//         {" "}
//         <h2 className="text-2xl font-bold">User Management</h2>{" "}
//         <button onClick={handleCreate} className="btn btn-primary gap-2">
//           {" "}
//           <FaPlus /> Add User{" "}
//         </button>{" "}
//       </div>
//       ```
//       <div className="card bg-base-100 shadow-xl">
//         <div className="card-body overflow-x-auto">
//           <table className="table table-zebra">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Role</th>
//                 <th>Department</th>
//                 <th>Phone</th>
//                 <th className="text-center">Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {users.length === 0 ? (
//                 <tr>
//                   <td colSpan="7" className="text-center py-10">
//                     No Users Found
//                   </td>
//                 </tr>
//               ) : (
//                 users.map((user, index) => (
//                   <tr key={user._id}>
//                     <td>{(page - 1) * limit + index + 1}</td>
//                     <td className="font-semibold">{user.name}</td>
//                     <td>{user.email}</td>
//                     <td>
//                       <span className="badge badge-info">{user.role}</span>
//                     </td>
//                     <td>{user.department}</td>
//                     <td>{user.phone}</td>
//                     <td className="flex gap-2 justify-center">
//                       <button
//                         onClick={() => handleEdit(user)}
//                         className="btn btn-sm btn-info"
//                       >
//                         <FaEdit /> Edit
//                       </button>
//                       <button
//                         onClick={() => handleDelete(user)}
//                         className="btn btn-sm btn-error"
//                       >
//                         <FaTrash /> Delete
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>

//           <div className="flex justify-center mt-4 gap-2">
//             <button
//               onClick={() => setPage((p) => Math.max(p - 1, 1))}
//               disabled={page === 1}
//               className="btn btn-sm"
//             >
//               Prev
//             </button>
//             {[...Array(totalPages)].map((_, i) => (
//               <button
//                 key={i}
//                 onClick={() => setPage(i + 1)}
//                 className={`btn btn-sm ${
//                   page === i + 1 ? "btn-primary" : "btn-ghost"
//                 }`}
//               >
//                 {i + 1}
//               </button>
//             ))}
//             <button
//               onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
//               disabled={page === totalPages}
//               className="btn btn-sm"
//             >
//               Next
//             </button>
//           </div>
//         </div>
//       </div>
//       {isModalOpen && (
//         <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
//           <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 relative animate-fade">
//             <button
//               onClick={handleCloseModal}
//               className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3 z-50"
//             >
//               ✕
//             </button>
//             <h3 className="text-xl font-bold mb-4">
//               {editingUser ? "Edit User" : "Add New User"}
//             </h3>
//             <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="form-control">
//                   <label className="label font-semibold">User ID</label>
//                   <input
//                     {...register("id", { required: true })}
//                     className="input input-bordered"
//                     placeholder="OF00111"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Name</label>
//                   <input
//                     {...register("name", { required: true })}
//                     className="input input-bordered"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Email</label>
//                   <input
//                     {...register("email")}
//                     className="input input-bordered"
//                     type="email"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Phone</label>
//                   <input
//                     {...register("phone")}
//                     className="input input-bordered"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Department</label>
//                   <input
//                     {...register("department")}
//                     className="input input-bordered"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Position</label>
//                   <input
//                     {...register("position")}
//                     className="input input-bordered"
//                   />
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">Role</label>
//                   <select
//                     {...register("role")}
//                     className="select select-bordered"
//                   >
//                     <option value="user">User</option>
//                     <option value="admin">Admin</option>
//                   </select>
//                 </div>
//                 <div className="form-control">
//                   <label className="label font-semibold">
//                     {editingUser ? "New Password (optional)" : "Password"}
//                   </label>
//                   <input
//                     {...register("password")}
//                     className="input input-bordered"
//                     type="password"
//                   />
//                 </div>
//                 <div className="form-control md:col-span-2">
//                   <label className="label font-semibold">Photo Path</label>
//                   <input
//                     {...register("photoPath")}
//                     className="input input-bordered"
//                     placeholder="photo.jpg"
//                   />
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 mt-6">
//                 <button
//                   type="button"
//                   onClick={handleCloseModal}
//                   className="btn btn-ghost"
//                 >
//                   Cancel
//                 </button>
//                 <button type="submit" className="btn btn-primary">
//                   {editingUser ? "Update User" : "Create User"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaEdit, FaEye, FaPlus, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import useAxiosPublic from "../../../../hooks/useAxiosPublic";

export default function UserManage() {
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset } = useForm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  // const [isViewOpen, setIsViewOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [editingUser, setEditingUser] = useState(null);

  const [page, setPage] = useState(1);
  const limit = 5;

  // Fetch Users
  const { data: usersData = {}, isLoading } = useQuery({
    queryKey: ["users", page],
    queryFn: async () => {
      const res = await axiosPublic.get(`/users?page=${page}&limit=${limit}`);
      return res.data;
    },
    keepPreviousData: true,
  });

  const users = usersData.users || [];
  const totalUsers = usersData.total || 0;
  const totalPages = Math.ceil(totalUsers / limit);

  // Create
  const createMutation = useMutation({
    mutationFn: async (data) =>
      axiosPublic.post("/users", data).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Success!", "User Created!", "success");
      handleCloseModal();
    },
  });

  // Update
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) =>
      axiosPublic.patch(`/users/${id}`, data).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Success!", "User Updated!", "success");
      handleCloseModal();
    },
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: async (id) =>
      axiosPublic.delete(`/users/${id}`).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      Swal.fire("Deleted!", "User Deleted!", "success");
    },
  });

  const onSubmit = async (data) => {
    if (!data.password) delete data.password;
    if (editingUser) updateMutation.mutate({ id: editingUser._id, data });
    else createMutation.mutate(data);
  };

  const handleCreate = () => {
    setEditingUser(null);
    reset();
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    reset({ ...user, password: "" });
    setIsModalOpen(true);
  };

  // const handleView = (user) => {
  //   setSelectedUser(user);
  //   setIsViewOpen(true);
  // };

  const handleDelete = (user) => {
    Swal.fire({
      title: "Are you sure?",
      text: `Delete user "${user.name}"?`,
      icon: "warning",
      showCancelButton: true,
    }).then((res) => {
      if (res.isConfirmed) deleteMutation.mutate(user._id);
    });
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    reset();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">User Management</h2>
        <button onClick={handleCreate} className="btn btn-primary gap-2">
          <FaPlus /> Add User
        </button>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Dept</th>
                <th>Phone</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10">
                    No Users Found
                  </td>
                </tr>
              ) : (
                users.map((user, i) => (
                  <tr key={user._id}>
                    <td>{(page - 1) * limit + i + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className="badge badge-info">{user.role}</span>
                    </td>
                    <td>{user.department}</td>
                    <td>{user.phone}</td>
                    <td className="flex gap-2 justify-center">
                      {/* 👁️ View Button */}
                      <Link
                        to={`/dashboard/user-asset-view/${user.email}`}
                        className="btn btn-sm btn-success"
                      >
                        <FaEye /> View
                      </Link>

                      {/* Edit */}
                      <button
                        onClick={() => handleEdit(user)}
                        className="btn btn-sm btn-info"
                      >
                        <FaEdit /> Edit
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(user)}
                        className="btn btn-sm btn-error"
                      >
                        <FaTrash /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex justify-center mt-4 gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              className="btn btn-sm"
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`btn btn-sm ${
                  page === i + 1 ? "btn-primary" : "btn-ghost"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="btn btn-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {/* {isViewOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setIsViewOpen(false)}
              className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold mb-4">User Details</h3>

            <div className="space-y-2">
              <p>
                <strong>Name:</strong> {selectedUser.name}
              </p>
              <p>
                <strong>Email:</strong> {selectedUser.email}
              </p>
              <p>
                <strong>Phone:</strong> {selectedUser.phone}
              </p>
              <p>
                <strong>Department:</strong> {selectedUser.department}
              </p>
              <p>
                <strong>Position:</strong> {selectedUser.position}
              </p>
              <p>
                <strong>Role:</strong> {selectedUser.role}
              </p>
              <p>
                <strong>User ID:</strong> {selectedUser.id}
              </p>
            </div>

            <div className="mt-4 text-right">
              <button
                onClick={() => setIsViewOpen(false)}
                className="btn btn-primary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )} */}

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full relative">
            <button
              onClick={handleCloseModal}
              className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold mb-4">
              {editingUser ? "Edit User" : "Add New User"}
            </h3>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="grid grid-cols-2 gap-4"
            >
              <input
                {...register("id")}
                placeholder="User ID"
                className="input input-bordered"
              />
              <input
                {...register("name")}
                placeholder="Name"
                className="input input-bordered"
              />
              <input
                {...register("email")}
                placeholder="Email"
                className="input input-bordered"
              />
              <input
                {...register("phone")}
                placeholder="Phone"
                className="input input-bordered"
              />
              <input
                {...register("department")}
                placeholder="Department"
                className="input input-bordered"
              />
              <input
                {...register("position")}
                placeholder="Position"
                className="input input-bordered"
              />

              <select {...register("role")} className="select select-bordered">
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>

              <input
                {...register("password")}
                type="password"
                placeholder={
                  editingUser ? "New Password (optional)" : "Password"
                }
                className="input input-bordered col-span-2"
              />

              <div className="col-span-2 flex justify-end gap-2">
                <button
                  onClick={handleCloseModal}
                  type="button"
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
