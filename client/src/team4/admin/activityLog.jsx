export function addLog(action, user) {
  const logs = JSON.parse(localStorage.getItem("logs") || "[]");

  logs.unshift({
    action,
    user,
    time: new Date().toLocaleString(),
  });

  localStorage.setItem("logs", JSON.stringify(logs));
}

export function getLogs() {
  return JSON.parse(localStorage.getItem("logs") || "[]");
}
