"use client";
import { useEffect, useState } from "react";
import { getLogs } from "./activityLog";
import { userAPI } from "./api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    systemAdmins: 0,
    schoolAdmins: 0,
    teachers: 0,
    students: 0,
  });

  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const allUsers = await userAPI.getAllUsers();

        const systemAdmins = allUsers.filter(
          (u) => u.role?.name === "admin"
        ).length;

        const schoolAdmins = allUsers.filter(
          (u) => u.role?.name === "schooladmin"
        ).length;

        const teachers = allUsers.filter(
          (u) => u.role?.name === "schoolteacher"
        ).length;

        const students = allUsers.filter(
          (u) => u.role?.name === "schoolstudent"
        ).length;

        setStats({
          totalUsers: allUsers.length,
          systemAdmins,
          schoolAdmins,
          teachers,
          students,
        });

        setLogs(getLogs());
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-6">Админ самбар</h2>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <Card title="Нийт хэрэглэгч" value={stats.totalUsers} />
      </div>

      <div className="bg-white p-6 rounded-lg shadow border">
        <h3 className="text-lg font-semibold mb-2">Сүүлийн үйлдлүүд</h3>
        <p className="text-xs text-gray-500 mb-3">
          Системд хийгдсэн сүүлийн 5 үйлдэл
        </p>

        {logs.length === 0 ? (
          <p className="text-gray-500 text-sm">Мэдээлэл алга</p>
        ) : (
          <ul className="text-sm space-y-1">
            {logs.slice(0, 5).map((log, i) => (
              <li key={i}>
                {log.action} — <b>{log.user}</b>
                <span className="text-gray-400 ml-2 text-xs">{log.time}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Card({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow border">
      <p className="text-gray-600">{title}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
    </div>
  );
}
