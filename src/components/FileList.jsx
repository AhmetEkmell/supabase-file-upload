import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const FileList = ({ setNotification }) => {
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [deletingFiles, setDeletingFiles] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    setLoadingFiles(true);
    const { data, error } = await supabase.storage.from("uploads").list();
    setLoadingFiles(false);

    if (error) {
      console.error("Listeleme hatası:", error.message);
    } else {
      setFiles(data);
    }
  };

  const handleDownload = async (file) => {
    const { data, error } = await supabase.storage.from("uploads").download(file.name);

    if (error) {
      setNotification({ type: "error", message: `${file.name} indirilemedi.` });
      setTimeout(() => setNotification(null), 4000);
    } else {
      const fileMimetype = file?.metadata?.mimetype || "application/octet-stream";
      const blob = new Blob([data], { type: fileMimetype });

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);
    }
  };

  const handleDelete = async (file) => {
    const { error } = await supabase.storage.from("uploads").remove([file.name]);

    if (error) {
      setNotification({ type: "error", message: `${file.name} silinemedi.` });
      setTimeout(() => setNotification(null), 4000);
    } else {
      setNotification({ type: "success", message: `${file.name} başarıyla silindi.` });
      setFiles((prev) => prev.filter((f) => f.name !== file.name));

      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleDeleteAll = async () => {
    if (files.length === 0) return;
    if (!window.confirm("Tüm dosyaları silmek istediğinize emin misiniz?")) return;

    setDeletingFiles(true);
    const fileNames = files.map((f) => f.name);
    const { error } = await supabase.storage.from("uploads").remove(fileNames);

    setDeletingFiles(false);

    if (error) {
      setNotification({ type: "error", message: `Tüm dosyalar silinemedi.` });
    } else {
      setNotification({ type: "success", message: `Tüm dosyalar silindi.` });
      setFiles([]);
    }

    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <React.Fragment>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <h2 className="text-xl font-semibold">📂 Yüklenen Dosyalar</h2>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={fetchFiles}
            className="text-sm px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            {loadingFiles ? "Yükleniyor..." : "Yenile"}
          </button>
          <button
            onClick={handleDeleteAll}
            className="text-sm px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition disabled:opacity-50"
            disabled={deletingFiles}
          >
            {deletingFiles ? "Siliniyor..." : "Tümünü Sil"}
          </button>
        </div>
      </div>

      {loadingFiles ? (
        <p className="text-gray-400 italic text-sm">Dosyalar yükleniyor...</p>
      ) : files.length === 0 ? (
        <p className="text-gray-400 italic text-sm">Henüz dosya yüklenmedi.</p>
      ) : (
        <ul className="space-y-4 overflow-y-auto pr-2" style={{ maxHeight: "400px" }}>
          {files.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between bg-gray-50 p-3 rounded-lg shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="bg-amber-100 text-amber-600 p-2 rounded-full">📄</div>
                <div>
                  <p className="text-gray-700 font-medium text-sm break-words max-w-[200px]">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {(file.metadata?.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => handleDownload(file)}
                  className="text-blue-600 text-sm hover:underline cursor-pointer"
                >
                  İndir
                </button>
                <button
                  onClick={() => handleDelete(file)}
                  className="text-red-600 text-sm hover:underline cursor-pointer"
                >
                  Sil
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </React.Fragment>
  );
};

export default FileList;
