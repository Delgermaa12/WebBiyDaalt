import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { schoolAPI } from "./api";
import { addLog } from "./activityLog";

export default function SchoolForm({ isNew = true, id }) {
  const nav = useNavigate();

  const [f, setF] = useState({
    name: "",
    picture: "",
    priority: "",
  });

  useEffect(() => {
    if (!isNew && id) {
      const fetchSchool = async () => {
        try {
          const school = await schoolAPI.getSchoolById(id);
          if (school) setF(school);
        } catch (err) {
          console.error(err);
        }
      };
      fetchSchool();
    }
  }, [id, isNew]);

  async function save() {
    if (!f.name || !f.picture || !f.priority) {
      alert("Бүх талбарыг бөглөнө үү!");
      return;
    }

    try {
      if (isNew) {
        await schoolAPI.createSchool(f);

        // ★★★ СУРГУУЛЬ НЭМЭХ LOG ★★★
        addLog("Шинэ сургууль нэмсэн", f.name);

        alert("Сургууль амжилттай нэмэгдлээ");
      } else {
        await schoolAPI.updateSchool(id, f);

        // ★★★ СУРГУУЛЬ ЗАССАН LOG ★★★
        addLog("Сургуулийн мэдээлэл шинэчилсэн", f.name);

        alert("Сургуулийн мэдээлэл амжилттай шинэчлэгдлээ");
      }

      nav("/team4/admin/schools");
    } catch (err) {
      console.error(err);
      alert("Алдаа гарлаа!");
    }
  }

  return (
    <div className={isNew ? `p-5` : `p-0`}>
      {isNew && (
        <button
          onClick={() => nav(-1)}
          className="text-sm mb-3 flex items-center gap-1 text-gray-600 hover:underline"
        >
          ← Буцах
        </button>
      )}

      <div className="grid grid-cols-3 gap-4">
        <div
          className={
            isNew
              ? "shadow border col-span-2 bg-white  rounded-lg p-5"
              : "col-span-2 bg-white  rounded-lg p-5"
          }
        >
          <h2 className="font-semibold text-base mb-6">
            {isNew ? "Шинэ сургууль нэмэх" : "Сургууль засварлах"}
          </h2>

          {/* School Name */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Нэр <span className="text-red-500">*</span>
            </label>
            <input
              className={`w-full px-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e255b] ${
                isNew ? "border border-gray-300" : "border-0 bg-gray-50"
              }`}
              placeholder="Сургуулийн нэр"
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Зураг URL <span className="text-red-500">*</span>
            </label>
            <input
              className={`w-full px-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e255b] ${
                isNew ? "border border-gray-300" : "border-0 bg-gray-50"
              }`}
              placeholder="https://example.com/image.jpg"
              value={f.picture}
              onChange={(e) => setF({ ...f, picture: e.target.value })}
            />

            {!isNew && f.picture && (
              <div className="mt-3">
                <p className="text-xs text-gray-600 mb-2">Одоогийн зураг:</p>
                <img
                  src={f.picture}
                  alt="School preview"
                  className="w-full max-w-md h-64 object-cover rounded-lg shadow-md"
                  onError={(e) => {
                    e.target.src = "";
                    e.target.alt = "Зураг ачааллахад алдаа гарлаа";
                    e.target.className = "text-red-500 text-xs";
                  }}
                />
              </div>
            )}
          </div>

          {/* Priority */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Эрэмбэ (Priority) <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full px-3 py-2 text-sm rounded-md focus:outline-none focus:ring-2 focus:ring-[#1e255b] ${
                isNew ? "border border-gray-300" : "border-0 bg-gray-50"
              }`}
              value={f.priority}
              onChange={(e) => setF({ ...f, priority: e.target.value })}
            >
              <option value="">Сонгоно уу</option>
              <option value="1">1 (Хамгийн өндөр)</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <button
              onClick={save}
              className="bg-[#1e255b] text-white text-sm px-6 py-2.5 rounded hover:bg-[#151c4e] transition"
            >
              Хадгалах
            </button>

            {isNew && (
              <button
                onClick={() => nav("/team4/admin/schools")}
                className="border border-gray-300 text-sm px-6 py-2.5 rounded hover:bg-gray-50 transition"
              >
                Цуцлах
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
