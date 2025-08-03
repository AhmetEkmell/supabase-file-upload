import { useState } from "react";

import FileUpload from "./components/FileUpload";
import FileList from "./components/FileList";

function App() {
  const [notification, setNotification] = useState(null);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold text-center mb-6">📁 Supabase Dosya Yöneticisi</h1>

      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 max-w-xs p-4 rounded shadow-lg text-white ${
            notification.type === "success" ? "bg-green-600" : "bg-red-600"
          } animate-slideInOut`}
        >
          {notification.message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white shadow-lg rounded-xl p-6">
          <FileUpload setNotification={setNotification} />
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6 flex flex-col">
          <FileList setNotification={setNotification} />
        </div>
      </div>
    </div>
  );
}

export default App;
