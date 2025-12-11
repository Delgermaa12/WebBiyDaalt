import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addLog } from "./activityLog";
import { schoolAPI } from "./api";

export default function SchoolsList() {
  const nav = useNavigate();

  const [search, setSearch] = useState("");
  const [schools, setSchools] = useState([]);

  useEffect(() => {
    async function load() {
      const result = await schoolAPI.getAllSchools();
      setSchools(result);
    }
    load();
  }, []);

  async function remove(id, name) {
    if (!window.confirm(`${name} сургуулийг устгах уу?`)) return;

    try {
      await schoolAPI.deleteSchool(id); 
      addLog("Сургууль устгасан", name);
      setSchools((prev) => prev.filter((s) => s.id !== id));
      alert("Сургууль амжилттай устгагдлаа!");
    } catch (err) {
      console.error(err);
      alert("Сургуулийг устгах үед алдаа гарлаа!");
    }
  }

  const filtered = schools.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">

      <div className="flex items-center justify-between mb-6">
        <div className="relative w-64">
          <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Нэрээр хайх..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Link
          to="/team4/admin/schools/add"
          className="bg-[#00CBB8] text-white px-4 py-2 rounded"
        >
          + Сургууль нэмэх
        </Link>
      </div>

      <h2 className="text-xl font-bold mb-1">Сургуулиудын жагсаалт</h2>
      <p className="text-sm text-gray-500 mb-4">
        Нийт {filtered.length} сургууль байна
      </p>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="py-3 px-4">Нэр</th>
              <th className="py-3 px-4">Сүүлийн шинэчлэлт</th>
              <th className="py-3 px-4">Үйлдэл</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="3" className="text-center py-4 text-gray-500">
                  Сургууль олдсонгүй...
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <button
                      className="text-blue-600 hover:underline"
                      onClick={() => nav(`/team4/admin/schools/${u.id}`)}
                    >
                      {u.name}
                    </button>
                  </td>

                  <td className="py-3 px-4 text-gray-600">
                    {u.updated_on?.split("T").join(" ") || "--"}
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => remove(u.id, u.name)}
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
    </div>
  );
}
