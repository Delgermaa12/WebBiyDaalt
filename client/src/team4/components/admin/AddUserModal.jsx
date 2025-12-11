export default function AddUserModal({
  isOpen,
  onClose,
  onSave,
  loading,
  newUsername,
  setNewUsername,
  newRole,
  setNewRole,
  roleOptions,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-2xl"
        >
          ×
        </button>

        <h2 className="text-xl font-semibold mb-4">Шинэ хэрэглэгч нэмэх</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Хэрэглэгчийн нэр</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="w-full px-3 py-2 border rounded"
              placeholder="username оруулна уу"
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Үүрэг</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full px-3 py-2 border rounded"
            >
              {roleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 border rounded">
            Болих
          </button>

          <button
            onClick={onSave}
            disabled={loading}
            className="px-4 py-2 bg-[#00CBB8] text-white rounded disabled:opacity-70"
          >
            {loading ? "Хадгалж байна..." : "Хадгалах"}
          </button>
        </div>
      </div>
    </div>
  );
}
