import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const NavBar = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [showReports, setShowReports] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      setShowReports(true);
      
      const response = await fetch("/api/reports");
      if (response.ok) {
        const data = await response.json();
        setReports(data);
      } else {
        console.error("Failed to fetch reports");
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (id, reportName) => {
    try {
      const response = await fetch(
        `/api/reports/download/${id}`
      );
      if (response.ok) {
        const blob = await response.blob();

        // Check if the blob is a valid PDF
        if (blob.type !== "application/pdf") {
          console.error("Downloaded file is not a valid PDF");
          return;
        }

        // Create a URL for the blob
        const url = window.URL.createObjectURL(blob);

        // Create a link element and trigger the download
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", reportName);
        document.body.appendChild(link);
        link.click();

        // Clean up
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        console.error("Failed to download report");
      }
    } catch (error) {
      console.error("Error downloading report:", error);
    }
  };

  return (
    <nav className="flex justify-between items-center p-4 bg-transparent shadow-md fixed top-0 left-0 w-full z-10">
      <div className="flex items-center space-x-2">
        <img src="/pict-logo.png" alt="Logo 1" className="h-12" />
        <div className="w-[2px] h-8 bg-gray-500"></div>
        <img src="/pda-logo.png" alt="Logo 2" className="h-12" />
      </div>
      <div className="flex space-x-4">
        <button
          onClick={fetchReports}
          className="bg-blue-500 text-black px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Reports
        </button>
        <button
          onClick={() => navigate("/AdminLogin")}
          className="bg-yellow-500 text-black px-4 py-2 rounded-lg hover:bg-yellow-600"
        >
          Admin Login
        </button>
      </div>

      {showReports && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-1/2 max-h-[80vh] flex flex-col">
            <h3 className="text-2xl font-semibold mb-4 text-center">Reports</h3>
            <div className="overflow-y-auto flex-grow">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <div className="w-16 h-16 border-t-4 border-b-4 border-blue-500 rounded-full animate-spin"></div>
                  <p className="mt-4 text-lg text-gray-300">Loading reports...</p>
                </div>
              ) : reports.length > 0 ? (
                <ul className="space-y-4">
                  {reports.map((report) => (
                    <li
                      key={report.id}
                      className="flex justify-between items-center bg-gray-700 p-4 rounded-lg"
                    >
                      <span className="text-lg">{report.report_name}</span>
                      <button
                        onClick={() =>
                          handleDownload(report.id, report.report_name)
                        }
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                      >
                        Download
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-10">
                  <p className="text-lg text-gray-300">No reports available</p>
                </div>
              )}
            </div>
            {/* Sticky Close Button */}
            <div className="sticky bottom-0 bg-gray-800 pt-4">
              <button
                onClick={() => setShowReports(false)}
                className="w-full bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default NavBar;