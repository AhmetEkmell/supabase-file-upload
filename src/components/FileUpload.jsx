import React, { useState } from "react";
import { supabase } from "../lib/supabaseClient";

const FileUpload = ({ setNotification }) => {
  const [uploads, setUploads] = useState([]);

  const uploadSingleFile = async (upload) => {
    const { file, id } = upload;

    const interval = setInterval(() => {
      setUploads((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, progress: Math.min(f.progress + Math.random() * 15, 98) } : f
        )
      );
    }, 300);

    try {
      const { error } = await supabase.storage
        .from("uploads")
        .upload(`${Date.now()}-${file.name}`, file);

      clearInterval(interval);

      if (error) {
        throw new Error(error.message);
      }

      setUploads((prev) =>
        prev.map((f) => (f.id === id ? { ...f, progress: 100, status: "done" } : f))
      );

      setTimeout(() => {
        setUploads((prev) => prev.filter((f) => f.id !== id));
      }, 1000);

      return null;
    } catch (err) {
      clearInterval(interval);

      setUploads((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, status: "error", progress: 100, error: err.message } : f
        )
      );
      return { id, error: err.message };
    }
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);

    const newUploads = files.map((file) => ({
      id: `${file.name}-${Date.now()}`,
      file,
      name: file.name,
      progress: 0,
      status: "uploading",
      error: null,
    }));

    setUploads((prev) => [...prev, ...newUploads]);

    const results = await Promise.allSettled(newUploads.map(uploadSingleFile));

    const errors = results
      .map((r) => (r.status === "fulfilled" ? r.value : null))
      .filter((v) => v && v.error);

    if (errors.length > 0) {
      setNotification({
        type: "error",
        message: `${errors.length} dosya yüklenemedi.`,
      });
    } else {
      setNotification({
        type: "success",
        message: `Tüm dosyalar başarıyla yüklendi.`,
      });
    }

    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const retryUpload = async (upload) => {
    setUploads((prev) =>
      prev.map((f) => (f.id === upload.id ? { ...f, status: "uploading", error: null } : f))
    );

    const result = await uploadSingleFile(upload);

    if (result?.error) {
      setNotification({ type: "error", message: `${upload.name} tekrar yüklenemedi.` });
    } else {
      setNotification({ type: "success", message: `${upload.name} tekrar yüklendi.` });
    }

    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <React.Fragment>
      <h2 className="text-xl font-semibold mb-4">📤 Dosya Yükle</h2>
      <form className="flex flex-col gap-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition cursor-pointer">
          <label
            htmlFor="fileUpload"
            className="cursor-pointer flex flex-col items-center justify-center space-y-2"
          >
            <svg
              className="h-10 w-10 text-amber-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M4 12l4-4m0 0l4 4m-4-4v12"
              />
            </svg>
            <p className="text-gray-600 font-medium">Dosyaları seçiniz</p>
            <p className="text-sm text-gray-400">Birden fazla dosya seçebilirsin</p>
          </label>
          <input id="fileUpload" type="file" multiple onChange={handleUpload} className="hidden" />
        </div>
      </form>

      {uploads.length > 0 && (
        <div className="mt-6 space-y-4">
          {uploads.map((file) => (
            <div key={file.id} className="space-y-1">
              <div className="text-sm font-medium text-gray-700">{file.name}</div>
              <div className="w-full h-3 bg-gray-200 rounded overflow-hidden relative">
                <div
                  className={`h-3 absolute top-0 left-0 transition-all duration-300 ${
                    file.status === "error"
                      ? "bg-red-500"
                      : file.status === "done"
                      ? "bg-green-500"
                      : "bg-amber-500 animate-pulse"
                  }`}
                  style={{ width: `${file.progress}%` }}
                ></div>
              </div>

              {file.status === "error" && (
                <div className="text-red-600 text-sm flex items-center justify-between">
                  <span>{file.error}</span>
                  <button
                    onClick={() => retryUpload(file)}
                    className="ml-4 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-500"
                  >
                    Tekrar Dene
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </React.Fragment>
  );
};

export default FileUpload;
