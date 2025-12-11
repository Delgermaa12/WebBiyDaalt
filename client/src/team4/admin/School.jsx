import { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { schoolAPI, userAPI } from "./api";
import { Link, Outlet, useParams } from "react-router-dom";
import SchoolForm from "./SchoolForm";

export const School = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [school, setSchool] = useState();
  const [schoolUsersCount, setSchoolUsersCount] = useState(0);
  const [schoolCoursesCount, setSchoolCoursesCount] = useState(0);

  useEffect(() => {
    const fetchSchool = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const res = await schoolAPI.getSchoolById(id);
        const count = await userAPI.getSchoolUsersById(id);
        const courses = await schoolAPI.getCoursesBySchoolId(id);
        setSchool(res);
        setSchoolUsersCount(count.length);
        setSchoolCoursesCount(courses.length);
      } catch (error) {
        console.log("Failed to fetch school in school page: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchool();
  }, [id]);

  if (loading) return <div>Сургуулийн мэдээллийг татаж байна...</div>;

  const currentTab = location.pathname.split("/").pop();
  return (
    <div className="bg-[#f3f7fb] min-h-screen">
      <Topbar />

      <div className="flex pt-14">
        <Sidebar />

        <div className="flex-1 ml-64 px-8 py-8">
          <div className="mb-8 px-6">
            <h1 className="text-3xl font-bold text-[#0e153a]">
              {school.name || ""}
            </h1>
            <p className="text-gray-600 mt-1">Сургуулийн мэдээлэл</p>
          </div>

          {/* Табууд */}
          <div className="border-b border-gray-200 mb-6 px-6">
            <nav className="flex gap-8 text-sm font-medium">
              <Link
                to={`/team4/admin/schools/${id}`}
                className={`py-3 border-b-2 transition ${
                  currentTab === id ||
                  !["users", "classes", "courses"].includes(currentTab)
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Ерөнхий
              </Link>

              <Link
                to={`/team4/admin/schools/${id}/users`}
                className={`py-3 border-b-2 transition ${
                  currentTab === "users"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Хэрэглэгчид ({schoolUsersCount})
              </Link>

              <Link
                to={`/team4/admin/schools/${id}/courses`}
                className={`py-3 border-b-2 transition ${
                  currentTab === "users"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Хичээлүүд ({schoolCoursesCount})
              </Link>
            </nav>
          </div>

          {/* Табын агуулга */}
          <Outlet context={{ school }} />
          {currentTab === id ||
          !["users", "classes", "courses"].includes(currentTab) ? (
            <div className="bg-white rounded-lg shadow p-6">
              <SchoolForm isNew={false} id={id} />
            </div>
          ) : (
            <Outlet context={{ school }} />
          )}
        </div>
      </div>
    </div>
  );
};
