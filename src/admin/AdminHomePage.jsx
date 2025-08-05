import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Trophy,
  Lightbulb,
  FileText,
  Calendar as CalendarIcon,
  Bell,
  FileUp,
  Menu,
  X,
  LogOut,
  Download,
  Trash2,
} from "lucide-react";
import axios from "axios";
import PropTypes from "prop-types";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { useNavigate } from "react-router-dom";
const localizer = momentLocalizer(moment);
// Use this when fetching data

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [isAddQuizFormOpen, setIsAddQuizFormOpen] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizLink, setQuizLink] = useState("");

  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [isAddAnnouncementFormOpen, setIsAddAnnouncementFormOpen] =
    useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");

  // Contest state variables
  const [isContestModalOpen, setIsContestModalOpen] = useState(false);
  const [contests, setContests] = useState([]);
  const [isAddContestFormOpen, setIsAddContestFormOpen] = useState(false);
  const [contestTitle, setContestTitle] = useState("");
  const [contestLink, setContestLink] = useState("");

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventTitle, setEventTitle] = useState("");

  // Resources state variables
  const [resources, setResources] = useState([]);
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);
  const [isAddResourceFormOpen, setIsAddResourceFormOpen] = useState(false);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceContent, setResourceContent] = useState("");

  // For article links
  const [isAddArticleLinkFormOpen, setIsAddArticleLinkFormOpen] =
    useState(false);
  const [articleLink, setArticleLink] = useState("");
  const [selectedResourceId, setSelectedResourceId] = useState(null);

  // For YouTube links
  const [isAddYoutubeLinkFormOpen, setIsAddYoutubeLinkFormOpen] =
    useState(false);
  const [youtubeLink, setYoutubeLink] = useState("");

  // Add this to useEffect or wherever you initialize your component
  useEffect(() => {
    if (isResourceModalOpen) {
      fetchResources();
    }
  }, [isResourceModalOpen]);

  //Report state variables
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isAddReportFormOpen, setIsAddReportFormOpen] = useState(false);
  const [reportName, setReportName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (isReportModalOpen) {
      fetchReports();
    }
  }, [isReportModalOpen]);

  const fetchReports = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get("/api/admin-reports");
      setReports(response.data);
    } catch (error) {
      console.error("Error fetching reports:", error);
      alert("Failed to load reports. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const fileType = file.type;
      if (
        fileType !== "application/pdf" &&
        fileType !== "application/msword" &&
        fileType !==
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        alert("Please upload a PDF or Word document");
        return;
      }

      // Check file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        alert("File size cannot exceed 10MB");
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleAddReport = async (e) => {
    e.preventDefault();

    if (!reportName.trim() || !selectedFile) {
      alert("Please provide a report name and select a file");
      return;
    }

    const formData = new FormData();
    formData.append("reportName", reportName);
    formData.append("file", selectedFile);

    try {
      await axios.post("/api/admin-reports", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setReportName("");
      setSelectedFile(null);
      setIsAddReportFormOpen(false);
      fetchReports(); // Refresh the reports list
    } catch (error) {
      console.error("Error uploading report:", error);
      alert("Failed to upload report. Please try again.");
    }
  };

  const handleDownloadReport = async (reportId) => {
    try {
      const response = await axios.get(
        `/api/admin-reports/${reportId}/download`,
        {
          responseType: "blob",
        }
      );

      // Get content type from response
      const contentType = response.headers["content-type"];
      console.log("Downloaded content type:", contentType);

      // Get filename with extension
      const contentDisposition = response.headers["content-disposition"];
      let filename = "report.pdf"; // Provide default with extension

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch && filenameMatch.length === 2) {
          filename = filenameMatch[1];
        }
      }

      // Create blob with correct content type
      const blob = new Blob([response.data], { type: contentType });

      // Download
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to download report. Please try again.");
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      try {
        await axios.delete(`/api/admin-reports/${reportId}`);
        fetchReports(); // Refresh the reports list
      } catch (error) {
        console.error("Error deleting report:", error);
        alert("Failed to delete report. Please try again.");
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const fetchQuizzes = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-quizzes", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "/api/admin-announcements",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAnnouncements(data);
      }
    } catch (error) {
      console.error("Error fetching announcements:", error);
    }
  };

  // Fetch contests function
  const fetchContests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-contests", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setContests(data);
      }
    } catch (error) {
      console.error("Error fetching contests:", error);
    }
  };
  // Fetch resources
  const fetchResources = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "/api/admin/resources",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setResources(data);
      }
    } catch (error) {
      console.error("Error fetching resources:", error);
    }
  };

  // Add resource
  const handleAddResource = async () => {
    const trimmedTitle = resourceTitle.trim();
    const trimmedContent = resourceContent.trim();

    if (!trimmedTitle || !trimmedContent) {
      alert("Title and content must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "/api/admin/resources",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: trimmedTitle,
            content: trimmedContent,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add resource");
      }

      setIsAddResourceFormOpen(false);
      setResourceTitle("");
      setResourceContent("");
      fetchResources(); // Refresh list
    } catch (error) {
      console.error("Error adding resource:", error);
    }
  };

  // Delete resource with confirmation
  const handleDeleteResource = async (id) => {
    // Add confirmation dialog
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource? This will also delete all associated article and YouTube links."
    );

    if (!confirmed) {
      return; // User canceled the deletion
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin/resources/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchResources(); // Refresh the list
      } else {
        throw new Error("Failed to delete resource");
      }
    } catch (error) {
      console.error("Error deleting resource:", error);
    }
  };

  // Add article link
  const handleAddArticleLink = async (resourceId) => {
    const trimmedLink = articleLink.trim();

    if (!trimmedLink) {
      alert("Article link must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin/resources/${resourceId}/article-links`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            link: trimmedLink,
            resource: { id: resourceId },
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add article link");
      }

      setIsAddArticleLinkFormOpen(false);
      setArticleLink("");
      setSelectedResourceId(null);
      fetchResources(); // Refresh list
    } catch (error) {
      console.error("Error adding article link:", error);
    }
  };

  // Delete article link
  const handleDeleteArticleLink = async (resourceId, linkId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin/resources/${resourceId}/article-links/${linkId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchResources(); // Refresh the list
      } else {
        throw new Error("Failed to delete article link");
      }
    } catch (error) {
      console.error("Error deleting article link:", error);
    }
  };

  // Add YouTube link
  const handleAddYoutubeLink = async (resourceId) => {
    const trimmedLink = youtubeLink.trim();

    if (!trimmedLink) {
      alert("YouTube link must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin/resources/${resourceId}/youtube-links`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            link: trimmedLink,
            resource: { id: resourceId },
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add YouTube link");
      }

      setIsAddYoutubeLinkFormOpen(false);
      setYoutubeLink("");
      setSelectedResourceId(null);
      fetchResources(); // Refresh list
    } catch (error) {
      console.error("Error adding YouTube link:", error);
    }
  };

  // Delete YouTube link
  const handleDeleteYoutubeLink = async (resourceId, linkId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin/resources/${resourceId}/youtube-links/${linkId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchResources(); // Refresh the list
      } else {
        throw new Error("Failed to delete YouTube link");
      }
    } catch (error) {
      console.error("Error deleting YouTube link:", error);
    }
  };
  const handleAddQuiz = async () => {
    const trimmedTitle = quizTitle.trim();
    const trimmedLink = quizLink.trim();

    if (!trimmedTitle || !trimmedLink) {
      alert("Title and quizLink must not be empty");
      return; // Stop execution if fields are empty
    }

    try {
      console.log("Sending data:", {
        title: trimmedTitle,
        quizLink: trimmedLink,
      }); // Debugging
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-quizzes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: trimmedTitle, quizLink: trimmedLink }),
      });

      if (!response.ok) {
        throw new Error("Failed to add quiz");
      }

      setIsAddQuizFormOpen(false);
      setQuizTitle("");
      setQuizLink("");
      fetchQuizzes(); // Refresh list
    } catch (error) {
      console.error("Error adding quiz:", error);
    }
  };

  const handleAddAnnouncement = async () => {
    const trimmedTitle = announcementTitle.trim();
    const trimmedContent = announcementContent.trim();

    if (!trimmedTitle || !trimmedContent) {
      alert("Title and content must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "/api/admin-announcements",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: trimmedTitle,
            content: trimmedContent,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add announcement");
      }

      setIsAddAnnouncementFormOpen(false);
      setAnnouncementTitle("");
      setAnnouncementContent("");
      fetchAnnouncements(); // Refresh list
    } catch (error) {
      console.error("Error adding announcement:", error);
    }
  };

  // Handle add contest function
  const handleAddContest = async () => {
    const trimmedTitle = contestTitle.trim();
    const trimmedLink = contestLink.trim();

    if (!trimmedTitle || !trimmedLink) {
      alert("Title and contest link must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-contests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: trimmedTitle, link: trimmedLink }),
      });

      if (!response.ok) {
        throw new Error("Failed to add contest");
      }

      setIsAddContestFormOpen(false);
      setContestTitle("");
      setContestLink("");
      fetchContests(); // Refresh list
    } catch (error) {
      console.error("Error adding contest:", error);
    }
  };

  const handleDeleteQuiz = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin-quizzes/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchQuizzes(); // Refresh the list
      } else {
        throw new Error("Failed to delete quiz");
      }
    } catch (error) {
      console.error("Error deleting quiz:", error);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin-announcements/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchAnnouncements(); // Refresh the list
      } else {
        throw new Error("Failed to delete announcement");
      }
    } catch (error) {
      console.error("Error deleting announcement:", error);
    }
  };

  // Handle delete contest function
  const handleDeleteContest = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin-contests/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchContests(); // Refresh the list
      } else {
        throw new Error("Failed to delete contest");
      }
    } catch (error) {
      console.error("Error deleting contest:", error);
    }
  };

  const fetchEventsByDate = async (date) => {
    try {
      const formattedDate = moment(date).format("YYYY-MM-DD");
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin-events/by-date?date=${formattedDate}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  const fetchAllEvents = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-events", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error("Error fetching all events:", error);
    }
  };

  // Add this to your component's useEffect
  useEffect(() => {
    if (isEventModalOpen) {
      fetchAllEvents();
      setSelectedDate(new Date()); // Set today as default selected date
    }
  }, [isEventModalOpen]);

  const handleAddEvent = async () => {
    const trimmedTitle = eventTitle.trim();

    if (!trimmedTitle) {
      alert("Event title must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          date: moment(selectedDate).format("YYYY-MM-DD"),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add event");
      }

      const newEvent = await response.json();
      setEvents([...events, newEvent]);
      setEventTitle("");
    } catch (error) {
      console.error("Error adding event:", error);
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/admin-events/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setEvents(events.filter((event) => event.id !== id));
      } else {
        throw new Error("Failed to delete event");
      }
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const handleSelectSlot = (slotInfo) => {
    setSelectedDate(slotInfo.start);
    fetchEventsByDate(slotInfo.start);
  };

  const handleSelectEvent = (event) => {
    if (window.confirm("Do you want to delete this event?")) {
      handleDeleteEvent(event.id);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/");
  };

  const menuItems = [
    {
      icon: <BookOpen className="w-5 h-5" />,
      label: "Quizzes",
      onClick: () => {
        setIsQuizModalOpen(true); // Open the quiz modal when "Quizzes" is clicked
        fetchQuizzes();
      },
    },
    {
      icon: <Trophy className="w-5 h-5" />,
      label: "Contests",
      onClick: () => {
        setIsContestModalOpen(true);
        fetchContests();
      },
    },
    {
      icon: <FileText className="w-5 h-5" />,
      label: "Resources",
      onClick: () => {
        setIsResourceModalOpen(true);
        fetchResources();
      },
    },
    { icon: <Lightbulb className="w-5 h-5" />, label: "Guidance" },
    {
      icon: <CalendarIcon className="w-5 h-5" />,
      label: "Events",
      onClick: () => {
        setIsEventModalOpen(true);
        fetchEventsByDate();
      },
    },
    {
      icon: <Bell className="w-5 h-5" />,
      label: "Announcements",
      onClick: () => {
        setIsAnnouncementModalOpen(true);
        fetchAnnouncements();
      },
    },
    {
      icon: <FileUp className="w-5 h-5" />,
      label: "Reports",
      onClick: () => {
        setIsReportModalOpen(true);
        fetchReports();
      },
    },
    {
      icon: <LogOut className="w-5 h-5 text-red-500" />,
      label: <span className="text-red-500 text-lg font-bold">Logout</span>,
      onClick: handleLogout,
    },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 transition-opacity lg:hidden ${
          isOpen ? "opacity-100 z-40" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={`
	          fixed top-0 left-0 h-full w-64 bg-gray-900 text-white shadow-lg transform transition-transform duration-300 ease-in-out z-50
	          ${
              isOpen ? "translate-x-0" : "-translate-x-full"
            } lg:translate-x-0 lg:static lg:z-0
	        `}
      >
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Admin Dashboard</h2>
        </div>

        <nav className="mt-6">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className="w-full flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            >
              {item.icon}
              <span className="ml-3">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
      {/* Resources Modal */}
      {isResourceModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-3/4 max-w-4xl">
            <h2 className="text-xl font-bold mb-4">Resources</h2>
            <div className="max-h-96 overflow-y-auto mb-4">
              {resources.map((resource) => (
                <div
                  key={resource.id}
                  className="p-4 mb-4 border border-gray-600 rounded-lg"
                >
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold">{resource.title}</h3>
                    <button
                      onClick={() => handleDeleteResource(resource.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="mb-4 text-gray-300">{resource.content}</p>

                  {/* Article Links */}
                  <div className="mb-3">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-md font-medium">Article Links</h4>
                      <button
                        onClick={() => {
                          setSelectedResourceId(resource.id);
                          setIsAddArticleLinkFormOpen(true);
                        }}
                        className="text-blue-400 hover:text-blue-500 text-sm"
                      >
                        + Add Article Link
                      </button>
                    </div>
                    <ul className="pl-4">
                      {resource.articleLinks &&
                      resource.articleLinks.length > 0 ? (
                        resource.articleLinks.map((link) => (
                          <li
                            key={link.id}
                            className="flex justify-between items-center mb-1"
                          >
                            <a
                              href={link.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 truncate max-w-lg"
                            >
                              {link.link}
                            </a>
                            <button
                              onClick={() =>
                                handleDeleteArticleLink(resource.id, link.id)
                              }
                              className="text-red-500 hover:text-red-600 ml-2"
                            >
                              Delete
                            </button>
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-400">
                          No article links added
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* YouTube Links */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-md font-medium">YouTube Links</h4>
                      <button
                        onClick={() => {
                          setSelectedResourceId(resource.id);
                          setIsAddYoutubeLinkFormOpen(true);
                        }}
                        className="text-blue-400 hover:text-blue-500 text-sm"
                      >
                        + Add YouTube Link
                      </button>
                    </div>
                    <ul className="pl-4">
                      {resource.youtubeLinks &&
                      resource.youtubeLinks.length > 0 ? (
                        resource.youtubeLinks.map((link) => (
                          <li
                            key={link.id}
                            className="flex justify-between items-center mb-1"
                          >
                            <a
                              href={link.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 truncate max-w-lg"
                            >
                              {link.link}
                            </a>
                            <button
                              onClick={() =>
                                handleDeleteYoutubeLink(resource.id, link.id)
                              }
                              className="text-red-500 hover:text-red-600 ml-2"
                            >
                              Delete
                            </button>
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-400">
                          No YouTube links added
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setIsResourceModalOpen(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => setIsAddResourceFormOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Resource
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Resource Form */}
      {isAddResourceFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add Resource</h2>
            <div>
              <label className="block text-gray-300">Title:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={resourceTitle}
                onChange={(e) => setResourceTitle(e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <label className="block text-gray-300">Content:</label>
              <textarea
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                value={resourceContent}
                onChange={(e) => setResourceContent(e.target.value)}
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setIsAddResourceFormOpen(false)}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAddResource}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Resource
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Article Link Form */}
      {isAddArticleLinkFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add Article Link</h2>
            <div>
              <label className="block text-gray-300">Link URL:</label>
              <input
                type="url"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={articleLink}
                onChange={(e) => setArticleLink(e.target.value)}
                placeholder="https://example.com/article"
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setIsAddArticleLinkFormOpen(false);
                  setSelectedResourceId(null);
                }}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAddArticleLink(selectedResourceId)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add YouTube Link Form */}
      {isAddYoutubeLinkFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add YouTube Link</h2>
            <div>
              <label className="block text-gray-300">YouTube URL:</label>
              <input
                type="url"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={youtubeLink}
                onChange={(e) => setYoutubeLink(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setIsAddYoutubeLinkFormOpen(false);
                  setSelectedResourceId(null);
                }}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAddYoutubeLink(selectedResourceId)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Modal */}
      {isQuizModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Quizzes</h2>
            <div className="max-h-64 overflow-y-auto mb-4">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex justify-between items-center py-2 border-b border-gray-600"
                >
                  <span>{quiz.title}</span>
                  <button
                    onClick={() => handleDeleteQuiz(quiz.id)}
                    className="text-red-500 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setIsQuizModalOpen(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => setIsAddQuizFormOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Quiz Form */}
      {isAddQuizFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add Quiz</h2>
            <div>
              <label className="block text-gray-300">Quiz Title:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <label className="block text-gray-300">Quiz Link:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={quizLink}
                onChange={(e) => setQuizLink(e.target.value)}
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setIsAddQuizFormOpen(false)}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAddQuiz}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Announcements Modal */}
      {isAnnouncementModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Announcements</h2>
            <div className="max-h-64 overflow-y-auto mb-4">
              {announcements.length > 0 ? (
                announcements.map((announcement) => (
                  <div
                    key={announcement.id}
                    className="py-2 border-b border-gray-600"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{announcement.title}</span>
                      <button
                        onClick={() =>
                          handleDeleteAnnouncement(announcement.id)
                        }
                        className="text-red-500 hover:text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      {announcement.content}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No announcements yet.</p>
              )}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setIsAnnouncementModalOpen(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => setIsAddAnnouncementFormOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Announcement Form */}
      {isAddAnnouncementFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add Announcement</h2>
            <div>
              <label className="block text-gray-300">Title:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <label className="block text-gray-300">Content:</label>
              <textarea
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                value={announcementContent}
                onChange={(e) => setAnnouncementContent(e.target.value)}
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setIsAddAnnouncementFormOpen(false)}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAddAnnouncement}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contests Modal */}
      {isContestModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Contests</h2>
            <div className="max-h-64 overflow-y-auto mb-4">
              {contests.length > 0 ? (
                contests.map((contest) => (
                  <div
                    key={contest.id}
                    className="flex justify-between items-center py-2 border-b border-gray-600"
                  >
                    <span>{contest.title}</span>
                    <button
                      onClick={() => handleDeleteContest(contest.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">No contests yet.</p>
              )}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setIsContestModalOpen(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => setIsAddContestFormOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Contest
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Contest Form */}
      {isAddContestFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Add Contest</h2>
            <div>
              <label className="block text-gray-300">Contest Title:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={contestTitle}
                onChange={(e) => setContestTitle(e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <label className="block text-gray-300">Contest Link:</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={contestLink}
                onChange={(e) => setContestLink(e.target.value)}
                required
              />
            </div>
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => setIsAddContestFormOpen(false)}
                className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleAddContest}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Add Contest
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Event Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-11/12 max-w-4xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Events Calendar</h2>
            <div
              style={{ height: window.innerWidth < 768 ? "300px" : "500px" }}
            >
              <BigCalendar
                localizer={localizer}
                events={events.map((event) => ({
                  id: event.id,
                  title: event.title,
                  start: new Date(event.date),
                  end: new Date(event.date),
                }))}
                startAccessor="start"
                endAccessor="end"
                selectable
                onSelectSlot={handleSelectSlot}
                onSelectEvent={handleSelectEvent}
                defaultView="month"
                views={["month"]}
              />
            </div>
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">
                Events on{" "}
                {selectedDate ? selectedDate.toDateString() : "selected date"}
              </h3>
              <div className="max-h-40 overflow-y-auto mb-4">
                {events.filter(
                  (event) =>
                    moment(event.date).format("YYYY-MM-DD") ===
                    moment(selectedDate).format("YYYY-MM-DD")
                ).length > 0 ? (
                  events
                    .filter(
                      (event) =>
                        moment(event.date).format("YYYY-MM-DD") ===
                        moment(selectedDate).format("YYYY-MM-DD")
                    )
                    .map((event) => (
                      <div
                        key={event.id}
                        className="flex justify-between items-center py-2 border-b border-gray-600"
                      >
                        <span>{event.title}</span>
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    ))
                ) : (
                  <p className="text-gray-400">No events on this date.</p>
                )}
              </div>
              <div className="mt-4">
                <label className="block text-gray-300">Event Title:</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  required
                />
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setIsEventModalOpen(false)}
                  className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                >
                  Close
                </button>
                <button
                  onClick={handleAddEvent}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Add Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Reports Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Reports</h2>
            <div className="max-h-64 overflow-y-auto mb-4">
              {isLoading ? (
                <p className="text-gray-400">Loading reports...</p>
              ) : reports.length > 0 ? (
                reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex justify-between items-center py-2 border-b border-gray-600"
                  >
                    <div className="flex flex-col">
                      <span className="truncate max-w-[200px] font-medium">
                        {report.reportName}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatDate(report.uploadedAt)}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownloadReport(report.id)}
                        className="text-blue-500 hover:text-blue-600"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteReport(report.id)}
                        className="text-red-500 hover:text-red-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400">
                  No reports available. Upload one using the button below.
                </p>
              )}
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
              <button
                onClick={() => setIsAddReportFormOpen(true)}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Upload Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Report Form */}
      {isAddReportFormOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4">Upload Report</h2>
            <form onSubmit={handleAddReport}>
              <div>
                <label className="block text-gray-300">Report Name:</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  required
                />
              </div>
              <div className="mt-4">
                <label className="block text-gray-300">
                  Report File (PDF/Word):
                </label>
                <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    <FileUp className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-400">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-blue-500 hover:text-blue-400 focus-within:outline-none"
                      >
                        <span>Upload a file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="sr-only"
                          onChange={handleFileChange}
                          required
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-400">
                      PDF, DOC, or DOCX up to 10MB
                    </p>
                  </div>
                </div>
                {selectedFile && (
                  <p className="mt-2 text-sm text-gray-300 truncate">
                    Selected file: {selectedFile.name}
                  </p>
                )}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddReportFormOpen(false)}
                  className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Upload Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
function ContentArea({
  isAddQuizFormOpen,
  setIsAddQuizFormOpen,
  quizTitle,
  setQuizTitle,
  quizLink,
  setQuizLink,
  handleAddQuiz,
  isAddContestFormOpen,
  setIsAddContestFormOpen,
  contestTitle,
  setContestTitle,
  contestLink,
  setContestLink,
  handleAddContest,
}) {
  const [stats, setStats] = useState({
    contests: 0,
    totalQuizzes: 0,
    totalResources: 0,
    totalAnnouncements: 0,
    totalGuidance: 0, // Added default value for guidance
    totalReports: 0, // Added for reports
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          "/api/dashboard/stats",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const data = await response.json();
          // Add guidance with default value of 0 since it doesn't exist in backend
          setStats({
            ...data,
            totalGuidance: 0,
          });
        }
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      }
    };
    const fetchNotes = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await fetch("/api/notes", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setNotes(data);
        }
      } catch (error) {
        console.error("Error fetching admin notes:", error);
        setError("Failed to load notes. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    Promise.all([fetchStats(), fetchNotes()]);
  }, []);

  // Get activity type color
  const getActivityColor = (type) => {
    switch (type) {
      case "quiz":
        return "bg-green-400";
      case "resource":
        return "bg-purple-400";
      case "announcement":
        return "bg-orange-400";
      case "contest":
        return "bg-blue-400";
      case "report":
        return "bg-yellow-400";
      default:
        return "bg-gray-400";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const handleAddNote = async () => {
    if (!newNote.trim()) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/notes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newNote }),
      });

      if (response.ok) {
        const addedNote = await response.json();
        setNotes([addedNote, ...notes]);
        setNewNote("");
        setError("");
      } else {
        throw new Error("Failed to add note");
      }
    } catch (err) {
      console.error("Error adding note:", err);
      setError("Failed to add note. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const handleDeleteNote = async (noteId) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/notes/${noteId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setNotes(notes.filter((note) => note.id !== noteId));
        setError("");
      } else {
        throw new Error("Failed to delete note");
      }
    } catch (err) {
      console.error("Error deleting note:", err);
      setError("Failed to delete note. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const startEditing = (note) => {
    setEditingNoteId(note.id);
    setEditText(note.content);
  };

  const cancelEditing = () => {
    setEditingNoteId(null);
    setEditText("");
  };
  const handleUpdateNote = async (noteId) => {
    if (!editText.trim()) return;

    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/notes/${noteId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: editText }),
        }
      );

      if (response.ok) {
        const updatedNote = await response.json();
        setNotes(
          notes.map((note) => (note.id === noteId ? updatedNote : note))
        );
        setEditingNoteId(null);
        setError("");
      } else {
        throw new Error("Failed to update note");
      }
    } catch (err) {
      console.error("Error updating note:", err);
      setError("Failed to update note. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 text-white">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Active Contest</h3>
          <p className="text-3xl font-bold text-blue-400">{stats.contests}</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Total Quizzes</h3>
          <p className="text-3xl font-bold text-green-400">
            {stats.totalQuizzes}
          </p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Total Resources</h3>
          <p className="text-3xl font-bold text-purple-400">
            {stats.totalResources}
          </p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Announcements</h3>
          <p className="text-3xl font-bold text-orange-400">
            {stats.totalAnnouncements}
          </p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Reports</h3>
          <p className="text-3xl font-bold text-yellow-400">
            {stats.totalReports || 0}
          </p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-2">Guidance</h3>
          <p className="text-3xl font-bold text-pink-400">
            {stats.totalGuidance}
          </p>
        </div>
      </div>

      {/* Admin Notes Section - Replaces Recent Activity */}
      <div className="mt-8 bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Admin Notes</h3>

        {error && (
          <div className="bg-red-900/30 border border-red-500 text-red-200 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        {/* Add Note Form */}
        <div className="mb-6 pb-4 border-b border-gray-600">
          <div className="flex">
            <textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Add a new note..."
              className="flex-grow bg-gray-700 text-white rounded-l p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
            />
            <button
              onClick={handleAddNote}
              disabled={!newNote.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-500 rounded-r px-4 flex items-center justify-center disabled:bg-blue-800 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white rounded-full border-t-transparent"></div>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Notes List */}
        {isLoading && notes.length === 0 ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {notes.length > 0 ? (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-gray-700/50 rounded-lg p-4 border-l-4 border-blue-500"
                >
                  {editingNoteId === note.id ? (
                    <div className="space-y-3">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full bg-gray-600 text-white rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={cancelEditing}
                          className="flex items-center px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-sm"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Cancel
                        </button>
                        <button
                          onClick={() => handleUpdateNote(note.id)}
                          className="flex items-center px-2 py-1 bg-green-600 hover:bg-green-500 rounded text-sm"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4 mr-1"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="text-gray-200 whitespace-pre-wrap">
                        {note.content}
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <span className="text-sm text-gray-400">
                          {formatDate(note.createdAt)}
                          {note.updatedAt !== note.createdAt && " (edited)"}
                        </span>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => startEditing(note)}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-400">
                No notes available. Add your first note above.
              </div>
            )}
          </div>
        )}
      </div>
      {/* Quick Actions */}
      {/*      
      <div className="mt-8 bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => setIsAddQuizFormOpen(true)}
            className="p-4 bg-blue-900 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <BookOpen className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <span className="text-sm text-center block">Add Quiz</span>
          </button>
          {isAddQuizFormOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
                <h2 className="text-xl font-bold mb-4">Add Quiz</h2>
                <div>
                  <label className="block text-gray-300">Quiz Title:</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-gray-300">Quiz Link:</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={quizLink}
                    onChange={(e) => setQuizLink(e.target.value)}
                    required
                  />
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => setIsAddQuizFormOpen(false)}
                    className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddQuiz}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                  >
                    Add Quiz
                  </button>
                </div>
              </div>
            </div>
          )}
          <button
            onClick={() => setIsAddContestFormOpen(true)}
            className="p-4 bg-green-900 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Trophy className="w-6 h-6 text-green-400 mx-auto mb-2" />
            <span className="text-sm text-center block">New Contest</span>
          </button>
          {isAddContestFormOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-gray-900 text-white p-6 rounded-lg shadow-lg w-96">
                <h2 className="text-xl font-bold mb-4">Add Contest</h2>
                <div>
                  <label className="block text-gray-300">Contest Title:</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={contestTitle}
                    onChange={(e) => setContestTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-gray-300">Contest Link:</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-600 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={contestLink}
                    onChange={(e) => setContestLink(e.target.value)}
                    required
                  />
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={() => setIsAddContestFormOpen(false)}
                    className="mr-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddContest}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                  >
                    Add Contest
                  </button>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="p-4 bg-purple-900 rounded-lg hover:bg-purple-700 transition-colors"
          >
            <FileText className="w-6 h-6 text-purple-400 mx-auto mb-2" />
            <span className="text-sm text-center block">Upload Report</span>
          </button>

          <button
            onClick={() => setIsAnnouncementModalOpen(true)}
            className="p-4 bg-orange-900 rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Bell className="w-6 h-6 text-orange-400 mx-auto mb-2" />
            <span className="text-sm text-center block">Announcement</span>
          </button>
        </div>
      </div>*/}
    </div>
  );
}

const AdminHomePage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // Quiz state and handlers
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [isAddQuizFormOpen, setIsAddQuizFormOpen] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizLink, setQuizLink] = useState("");

  // Announcement state and handlers
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [isAddAnnouncementFormOpen, setIsAddAnnouncementFormOpen] =
    useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementContent, setAnnouncementContent] = useState("");

  // Contest state and handlers
  const [isContestModalOpen, setIsContestModalOpen] = useState(false);
  const [contests, setContests] = useState([]);
  const [isAddContestFormOpen, setIsAddContestFormOpen] = useState(false);
  const [contestTitle, setContestTitle] = useState("");
  const [contestLink, setContestLink] = useState("");

  // Event state and handlers
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventTitle, setEventTitle] = useState("");

  const fetchQuizzes = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-quizzes", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setQuizzes(data);
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
    }
  };

  // Handle add quiz
  const handleAddQuiz = async () => {
    const trimmedTitle = quizTitle.trim();
    const trimmedLink = quizLink.trim();

    if (!trimmedTitle || !trimmedLink) {
      alert("Title and quizLink must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-quizzes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: trimmedTitle, quizLink: trimmedLink }),
      });

      if (!response.ok) {
        throw new Error("Failed to add quiz");
      }

      setIsAddQuizFormOpen(false);
      setQuizTitle("");
      setQuizLink("");
      fetchQuizzes(); // Refresh list
    } catch (error) {
      console.error("Error adding quiz:", error);
    }
  };

  const fetchContests = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-contests", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setContests(data);
      }
    } catch (error) {
      console.error("Error fetching contests:", error);
    }
  };

  // Handle add contest
  const handleAddContest = async () => {
    const trimmedTitle = contestTitle.trim();
    const trimmedLink = contestLink.trim();

    if (!trimmedTitle || !trimmedLink) {
      alert("Title and contest link must not be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/admin-contests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title: trimmedTitle, link: trimmedLink }),
      });

      if (!response.ok) {
        throw new Error("Failed to add contest");
      }

      setIsAddContestFormOpen(false);
      setContestTitle("");
      setContestLink("");
      fetchContests(); // Refresh list
    } catch (error) {
      console.error("Error adding contest:", error);
    }
  };

  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      try {
        const response = await fetch(
          "/api/auth/validate",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Invalid token");
        }

        setIsLoading(false);
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        navigate("/");
      }
    };

    validateToken();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 shadow-sm lg:hidden">
        <div className="px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white">Admin Dashboard</h1>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-md hover:bg-gray-700"
          >
            {sidebarOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex h-[calc(100vh-56px)] lg:h-screen">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isQuizModalOpen={isQuizModalOpen}
          setIsQuizModalOpen={setIsQuizModalOpen}
          quizzes={quizzes}
          setQuizzes={setQuizzes}
          isAddQuizFormOpen={isAddQuizFormOpen}
          setIsAddQuizFormOpen={setIsAddQuizFormOpen} // Pass as prop
          quizTitle={quizTitle}
          setQuizTitle={setQuizTitle}
          quizLink={quizLink}
          setQuizLink={setQuizLink}
          handleAddQuiz={handleAddQuiz}
        />
        <main className="flex-1 overflow-y-auto bg-gray-900">
          <ContentArea
            isAddQuizFormOpen={isAddQuizFormOpen}
            setIsAddQuizFormOpen={setIsAddQuizFormOpen}
            quizTitle={quizTitle}
            setQuizTitle={setQuizTitle}
            quizLink={quizLink}
            setQuizLink={setQuizLink}
            handleAddQuiz={handleAddQuiz}
            isAddContestFormOpen={isAddContestFormOpen}
            setIsAddContestFormOpen={setIsAddContestFormOpen}
            contestTitle={contestTitle}
            setContestTitle={setContestTitle}
            contestLink={contestLink}
            setContestLink={setContestLink}
            handleAddContest={handleAddContest}
          />
        </main>
      </div>
    </div>
  );
};

export default AdminHomePage;
