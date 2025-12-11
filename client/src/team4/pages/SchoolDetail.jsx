"use client";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { schoolAPI } from "../services/usedAPI";
export const SchoolDetail = () => {
  const navigate = useNavigate();
  const { schoolId } = useParams();
  const [school, setSchool] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSchoolDetail = async () => {
      try {
        setLoading(true);
        const response = await schoolAPI.getSchoolById(schoolId);

        setSchool(response);
      } catch (err) {
        console.error("Сургуулийн дэлгэрэнгүй ачаалах алдаа:", err);
        setError("Сервертэй холбогдох боломжгүй");
      } finally {
        setLoading(false);
      }
    };

    if (schoolId) {
      fetchSchoolDetail();
    }
  }, [schoolId]);

  const handleBack = () => {
    navigate("/team4/welcome", { replace: false });
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#49BBBD]"></div>
          <p className="text-lg mt-4 text-gray-700">
            Мэдээллийг ачаалж байна...
          </p>
        </div>
      </div>
    );
  }

  if (error || !school) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">
            {error || "Сургуулийн мэдээлэл ологдсонгүй"}
          </p>
          <button
            onClick={handleBack}
            className="px-6 py-2 bg-[#49BBBD] text-white rounded-full hover:bg-[#3aa3a5] transition"
          >
            Буцах
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#49BBBD] to-[#3aa3a5] text-white p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 mb-6 hover:opacity-80 transition"
          >
            <span>←</span>
            <span>Буцах</span>
          </button>
          <h1 className="text-4xl font-bold">{school.name}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left - Image and Quick Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg overflow-hidden sticky top-8">
              {/* School Image */}
              <div className="h-48 bg-gray-200">
                <img
                  src={
                    school.picture && school.picture !== "no-image.jpg"
                      ? `/team4/school.png`
                      : "/team4/school.png"
                  }
                  alt={school.name}
                  className="w-100 h-100 object-cover"
                  onError={(e) => {
                    e.target.src = "/team4/school-placeholder.png";
                  }}
                />
              </div>

              {/* Quick Info */}
            </div>
          </div>

          {/* Right - Detailed Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* General Information */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Ерөнхий мэдээлэл
              </h2>

              <div className="space-y-6">
                <div>
                  <p className="text-sm text-gray-500 font-semibold mb-2">
                    Сургуулийн нэр
                  </p>
                  <p className="text-gray-800 text-lg">{school.name}</p>
                </div>

                {school.description && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Тайлбар
                    </p>
                    <p className="text-gray-800">{school.description}</p>
                  </div>
                )}

                {school.location && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Байршил
                    </p>
                    <p className="text-gray-800">{school.location}</p>
                  </div>
                )}

                {school.phone && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Утас
                    </p>
                    <p className="text-gray-800">
                      <a
                        href={`tel:${school.phone}`}
                        className="text-[#49BBBD] hover:underline"
                      >
                        {school.phone}
                      </a>
                    </p>
                  </div>
                )}

                {school.email && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Имэйл
                    </p>
                    <p className="text-gray-800">
                      <a
                        href={`mailto:${school.email}`}
                        className="text-[#49BBBD] hover:underline"
                      >
                        {school.email}
                      </a>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Management Information */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Удирдлагын мэдээлэл
              </h2>

              <div className="space-y-6">
                {school.created_on && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Үүсгэгдсэн огноо
                    </p>
                    <p className="text-gray-800">
                      {new Date(school.created_on).toLocaleString("mn-MN")}
                    </p>
                  </div>
                )}

                {school.updated_on && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Сүүлийн засварын огноо
                    </p>
                    <p className="text-gray-800">
                      {new Date(school.updated_on).toLocaleString("mn-MN")}
                    </p>
                  </div>
                )}

                {school.approved_on && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Батлагдсан огноо
                    </p>
                    <p className="text-gray-800">
                      {new Date(school.approved_on).toLocaleString("mn-MN")}
                    </p>
                  </div>
                )}

                {school.approved_by && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Батласан хүн
                    </p>
                    <p className="text-gray-800">{school.approved_by}</p>
                  </div>
                )}

                {school.updated_by && (
                  <div>
                    <p className="text-sm text-gray-500 font-semibold mb-2">
                      Сүүлийн засварлагч
                    </p>
                    <p className="text-gray-800">{school.updated_by}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
