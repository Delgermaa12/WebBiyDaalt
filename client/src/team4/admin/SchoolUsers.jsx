import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { schoolAPI, userAPI } from "./api";
import { addLog } from "./activityLog";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import AddUserModal from "../components/admin/AddUserModal";

export default function SchoolUsers() {
  const { id } = useParams();

  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);

  const [roleFilter, setRoleFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 20;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newRole, setNewRole] = useState("");
  const [loading, setLoading] = useState(false);

  const roleOptions = [
    { value: "", label: "Үүрэг сонгоно уу" },
    { value: "40", label: "Багш" },
    { value: "50", label: "Сурагч" },
  ];

  const roleLabels = {
    systemadmin: "Системийн админ",
    schooladmin: "Сургуулийн админ",
    teacher: "Багш",
    student: "Сурагч",
    user: "Хэрэглэгч",
  };

  useEffect(() => {
    const loadUsers = async () => {
      const schoolUsers = await userAPI.getSchoolUsersById(id);
      setUsers(schoolUsers);
    };
    loadUsers();
  }, [id]);

  const handleDeleteUserFromSchool = async (userId) => {
    if (!window.confirm("Энэ хэрэглэгчийг сургуулиас устгах уу?")) return;

    try {
      const deletedUser = users.find(u => u.id === userId);
      await schoolAPI.deleteUserFromSchoolByUserId(Number(id), Number(userId));
      addLog(
        "Сургуульд хэрэглэгч устгасан",
        deletedUser?.username || deletedUser?.email || "unknown"
      );

      setUsers((prev) => prev.filter((u) => u.id !== userId));
      alert("Амжилттай устгалаа!");
    } catch (err) {
      alert("Устгахад алдаа гарлаа");
      console.error(err);
    }
  };

  const handleAddUser = async () => {
    if (!newUsername.trim() || !newRole) {
      alert("Хэрэглэгчийн нэр болон үүрэг заавал оруулна уу!");
      return;
    }

    setLoading(true);

    try {
      const response = await schoolAPI.addUserToSchool(Number(id), {
        username: newUsername.trim(),
        role_id: Number(newRole),
      });

      addLog(
        `Сургуульд хэрэглэгч нэмсэн`,
        newUsername.trim()
      );

      const updated = await userAPI.getSchoolUsersById(id);
      setUsers(updated);

      alert("Амжилттай нэмэгдлээ!");
      setIsModalOpen(false);
      setNewUsername("");
      setNewRole("");

    } catch (err) {
      console.error("АЛДАА ГАРЛАА →", err);
      alert("Хэрэглэгч нэмэхэд алдаа гарлаа!");
    } finally {
      setLoading(false);
    }
  };


  const filtered = users.filter((u) => {
    const matchSearch = (u.first_name + " " + u.last_name + " " + u.email)
      .toLowerCase()
      .includes(search.toLowerCase());

    if (roleFilter === "all") return matchSearch;

    return matchSearch && u.role?.name === roleFilter;
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filtered.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filtered.length / usersPerPage);

  const getPageNumbers = () => {
    const maxButtons = 5;
    let start = Math.max(currentPage - 2, 1);
    let end = Math.min(start + maxButtons - 1, totalPages);

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  };

  return (
    <div className="bg-[#f3f7fb] min-h-screen">
      <Topbar />
      <div className="flex pt-14">
        <Sidebar />
        <div className="flex-1 ml-64 px-8 py-8">
          <div className="mb-8 px-6">
            <h1 className="text-3xl font-bold text-[#0e153a]">
              Сургуулийн хэрэглэгчид
            </h1>
          </div>

          <div className="w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="relative w-64">
                <span className="absolute left-3 top-2.5 text-gray-400 text-sm">
                  🔍
                </span>
                <input
                  type="text"
                  placeholder="Нэр эсвэл и-мэйлээр хайх..."
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-gray-300"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex gap-3 items-center">
                <select
                  className="border rounded-md px-3 py-2 text-sm text-gray-700"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="all">Бүгд</option>
                  <option value="systemadmin">Системийн админ</option>
                  <option value="schooladmin">Сургуулийн админ</option>
                  <option value="teacher">Багш</option>
                  <option value="student">Сурагч</option>
                  <option value="user">Хэрэглэгч</option>
                </select>

                <button
                  onClick={() => setIsModalOpen(true)}
                  className="bg-[#00CBB8] text-white font-medium px-4 py-2 rounded-md hover:bg-[#06b3a1]"
                >
                  + Хэрэглэгч нэмэх
                </button>
              </div>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="py-3 px-4">Нэр</th>
                    <th className="py-3 px-4">И-мэйл</th>
                    <th className="py-3 px-4">Хэрэглэгчийн нэр</th>
                    <th className="py-3 px-4">Үүрэг</th>
                    <th className="py-3 px-4">Үйлдэл</th>
                  </tr>
                </thead>

                <tbody>
                  {currentUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center text-gray-500 py-8"
                      >
                        Хэрэглэгч олдсонгүй...
                      </td>
                    </tr>
                  ) : (
                    currentUsers.map((u) => (
                      <tr key={u.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 cursor-pointer text-blue-600 hover:underline">
                          {u.first_name} {u.last_name}
                        </td>

                        <td className="py-3 px-4">{u.email}</td>
                        <td className="py-3 px-4">{u.username || "--"}</td>

                        <td className="py-3 px-4">
                          <span className="px-3 py-1 text-xs rounded bg-blue-100 text-blue-700">
                            {roleLabels[u.role?.name] || u.role?.name}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleDeleteUserFromSchool(u.id)}
                            className="text-red-500 hover:underline text-sm"
                          >
                            🗑 Устгах
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border rounded disabled:opacity-50"
                >
                  Өмнөх
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-4 py-2 border rounded ${
                      page === currentPage ? "bg-blue-600 text-white" : ""
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(p + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border rounded disabled:opacity-50"
                >
                  Дараах
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AddUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddUser}
        loading={loading}
        newUsername={newUsername}
        setNewUsername={setNewUsername}
        newRole={newRole}
        setNewRole={setNewRole}
        roleOptions={roleOptions}
      />
    </div>
  );
}
