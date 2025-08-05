import React, { useState, useEffect } from "react";
import BackgroundAnimation from "./BackgroundAnimation";
import Footer from "./Footer";
import QuoteAndCommittees from "./QuoteAndCommittees";
import LandPage from "./LandingPage";
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import NavBar from "./NavBar";

const Homepage = () => {
  // State management
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [expandedAnnouncement, setExpandedAnnouncement] = useState(null);
  const [loading, setLoading] = useState({
    events: true,
    announcements: true,
  });
  const [error, setError] = useState({
    events: null,
    announcements: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDateEvents, setSelectedDateEvents] = useState([]);

  // Data fetching
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch announcements
        const announcementsResponse = await fetch("/api/announcements");
        if (!announcementsResponse.ok) {
          throw new Error(
            `HTTP error! status: ${announcementsResponse.status}`
          );
        }
        const announcementsData = await announcementsResponse.json();
        setAnnouncements(announcementsData);
        setLoading((prev) => ({ ...prev, announcements: false }));
        setError((prev) => ({ ...prev, announcements: null }));
      } catch (err) {
        setError((prev) => ({ ...prev, announcements: err.message }));
        setLoading((prev) => ({ ...prev, announcements: false }));
      }

      try {
        // Fetch events
        const eventsResponse = await fetch("/api/events");
        if (!eventsResponse.ok) {
          throw new Error(`HTTP error! status: ${eventsResponse.status}`);
        }
        const eventsData = await eventsResponse.json();
        setEvents(Array.isArray(eventsData) ? eventsData : []);
        setLoading((prev) => ({ ...prev, events: false }));
        setError((prev) => ({ ...prev, events: null }));
      } catch (err) {
        setError((prev) => ({ ...prev, events: err.message }));
        setLoading((prev) => ({ ...prev, events: false }));
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    try {
      // No need to get the CSRF token since it's disabled in the backend
      // Simply proceed with the form submission
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
  
      // Handle non-JSON responses
      const contentType = response.headers.get("content-type");
      const data = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();
  
      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }
  
      alert("Feedback submitted successfully!");
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      alert(err.message || "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const tileContent = ({ date, view }) => {
    if (view === "month") {
      // Create date string in YYYY-MM-DD format
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const dateString = `${year}-${month}-${day}`;

      // Find ALL events with matching date
      const eventsForDate = events.filter((e) => {
        // Convert event date to YYYY-MM-DD format
        const eventDate = new Date(e.date);
        const eventYear = eventDate.getFullYear();
        const eventMonth = String(eventDate.getMonth() + 1).padStart(2, "0");
        const eventDay = String(eventDate.getDate()).padStart(2, "0");
        return `${eventYear}-${eventMonth}-${eventDay}` === dateString;
      });

      if (eventsForDate.length === 0) {
        return null;
      } else if (eventsForDate.length === 1) {
        return <div className="text-yellow-500 text-xs">•</div>;
      } else {
        // Multiple events - show a different indicator
        return (
          <div className="text-yellow-500 text-xs font-bold">
            {eventsForDate.length}
          </div>
        );
      }
    }
    return null;
  };

  const handleDateClick = (date) => {
    // Create date string in YYYY-MM-DD format
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    // Find ALL events with matching date
    const eventsForDate = events.filter((e) => {
      // Convert event date to YYYY-MM-DD format
      const eventDate = new Date(e.date);
      const eventYear = eventDate.getFullYear();
      const eventMonth = String(eventDate.getMonth() + 1).padStart(2, "0");
      const eventDay = String(eventDate.getDate()).padStart(2, "0");
      return `${eventYear}-${eventMonth}-${eventDay}` === dateString;
    });

    // Store all events for this date
    setSelectedDateEvents(eventsForDate);
    // Clear single selected event
    setSelectedEvent(null);
  };

  // Announcements section renderer
  const renderAnnouncements = () => (
    <div
      className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-1/2"
      style={{ maxHeight: "500px", overflowY: "auto" }}
    >
      <h3 className="text-2xl font-semibold mb-4 text-center">Announcements</h3>
      <div className="space-y-4">
        {loading.announcements ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500" />
          </div>
        ) : error.announcements ? (
          <div className="text-center">
            <p className="text-red-500 mb-2">{error.announcements}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-yellow-500 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : announcements.length > 0 ? (
          announcements.map((announcement) => (
            <div
              key={`announcement-${announcement.id}`}
              className="bg-gray-700 rounded-lg overflow-hidden transition-all duration-300"
            >
              <div
                onClick={() =>
                  setExpandedAnnouncement((prev) =>
                    prev?.id === announcement.id ? null : announcement
                  )
                }
                className="p-4 cursor-pointer hover:bg-gray-600 transition-colors"
              >
                <h4 className="text-lg font-semibold text-yellow-500">
                  {announcement.title}
                </h4>
              </div>
              {expandedAnnouncement?.id === announcement.id && (
                <div className="px-4 pb-4 pt-2 text-gray-300">
                  <p className="whitespace-pre-wrap text-left break-words bg-gray-800 p-3 rounded-lg">
                    {announcement.content}
                  </p>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <span className="text-gray-400 italic">
              No announcements currently. Check back later!
            </span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-black text-white">
      <NavBar />
      <LandPage />

      {/* About Us Section */}
      <section className="py-16 text-center px-4">
        <h2 className="text-3xl font-bold mb-8 text-yellow-500">About Us</h2>
        <div className="flex flex-col items-center gap-6">
          {/* PICT Section */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-3/4 flex flex-col md:flex-row items-center text-left">
            <div className="w-full md:w-1/3 text-center">
              <h3 className="text-2xl font-bold">PICT</h3>
              <img
                src="/pict-logo.png"
                alt="PICT Logo"
                className="h-16 mx-auto mt-2"
              />
            </div>
            <p className="w-full md:w-2/3 text-gray-300">
              Pune Institute of Computer Technology (PICT) is an elite academic
              institute located in Pune, known as "The Oxford of the East."
              Since its establishment in 1983, PICT has been at the forefront of
              revolutionizing education by nurturing skilled and industry-ready
              engineers. The institute is dedicated to value-based quality
              education in Information and Communication Technology (ICT) and
              has a well-established Research & Development (R&D) center.
              Faculty members at PICT have undertaken numerous research projects
              funded by renowned organizations.
            </p>
          </div>

          {/* PDA Section */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-3/4 flex flex-col md:flex-row items-center text-left">
            <div className="w-full md:w-1/3 text-center">
              <h3 className="text-2xl font-bold">PDA</h3>
              <img
                src="/pda-logo.png"
                alt="PDA Logo"
                className="h-16 mx-auto mt-2"
              />
            </div>
            <p className="w-full md:w-2/3 text-gray-300">
              Professional Development Activity (PDA) is an initiative by the IT
              department aimed at enhancing students' professional growth. It
              includes View Sharing Sessions with industry experts, Aptitude
              Tests for sharpening problem-solving skills, Coding Tests to
              strengthen technical proficiency, and Resume Building sessions to
              help students craft impactful resumes. Additionally, Interview
              Experience Sharing provides insights from peers about interviews
              with top companies. PDA goes beyond academics, equipping students
              with essential skills to navigate their careers confidently while
              fostering collaboration between the IT department and future
              professionals.
            </p>
          </div>
        </div>
      </section>

      {/* Events & Announcements Section */}
      <section className="py-16 text-center px-4">
        <h2 className="text-3xl font-bold mb-8 text-yellow-500">
          Upcoming Events
        </h2>
        <div className="flex flex-col md:flex-row justify-center gap-6 w-full md:w-3/4 mx-auto">
          {/* Calendar Section */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-1/2">
            <h3 className="text-2xl font-semibold mb-4 text-center">
              Event Calendar
            </h3>
            <div className="calendar-container flex flex-col">
              {/* Reduced calendar height to make room for events */}
              <div className="h-72">
                <Calendar
                  className="w-full bg-black text-white border-gray-700 p-2 rounded-lg mb-2"
                  tileContent={tileContent}
                  onClickDay={handleDateClick}
                />
              </div>

              {/* Events section with better visibility and proper height */}
              <div className="events-container mt-2">
                {selectedEvent ? (
                  <div className="p-3 bg-gray-700 rounded-lg">
                    <h4 className="text-lg font-semibold text-yellow-500">
                      {selectedEvent.title}
                    </h4>
                    <p className="text-sm text-gray-300 mt-1">
                      {selectedEvent.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(selectedEvent.date).toLocaleDateString()}
                    </p>
                  </div>
                ) : selectedDateEvents.length > 0 ? (
                  <div
                    className="p-3 bg-gray-700 rounded-lg"
                    style={{ maxHeight: "180px", overflowY: "auto" }}
                  >
                    <h4 className="text-lg font-semibold mb-2 sticky top-0 bg-gray-700 pb-1">
                      Events on{" "}
                      {new Date(
                        selectedDateEvents[0].date
                      ).toLocaleDateString()}
                    </h4>
                    {selectedDateEvents.map((event, index) => (
                      <div
                        key={event.id || index}
                        className="mb-2 pb-2 border-b border-gray-600 last:border-0"
                      >
                        <h5 className="text-md font-semibold text-yellow-500">
                          {event.title}
                        </h5>
                        {event.description && (
                          <p className="text-sm text-gray-300 mt-1">
                            {event.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {renderAnnouncements()}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 text-center px-4">
        <h2 className="text-3xl font-bold mb-8 text-yellow-500">Contact Us</h2>
        <div className="flex flex-col md:flex-row justify-center gap-6 w-full md:w-3/4 mx-auto">
          {/* Contact Information */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-1/2">
            <h3 className="text-2xl font-semibold text-center mb-6">
              Contact Information
            </h3>
            <div className="flex flex-col space-y-9">
              <div className="flex items-center space-x-4">
                <FaPhone className="text-yellow-500" />
                <p className="text-gray-300">Sachin Pande: (+91) 87668 08467</p>
              </div>
              <div className="flex items-center space-x-4">
                <FaEnvelope className="text-yellow-500" />
                <p className="text-gray-300">sspande@pict.edu</p>
              </div>
              <div className="flex items-center space-x-4">
                <FaMapMarkerAlt className="text-yellow-500" />
                <p className="text-gray-300">
                  Pune Institute of Computer Technology
                  <br />
                  Dhankawadi, Pune, Maharashtra-411043
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg w-full md:w-1/2">
            <h3 className="text-2xl font-semibold mb-6">Send a Message</h3>
            <form
              onSubmit={handleSubmit}
              className="mt-4 flex flex-col space-y-4"
            >
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="p-2 border rounded-lg bg-gray-700 text-white"
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="p-2 border rounded-lg bg-gray-700 text-white"
                required
              />
              <textarea
                name="message"
                placeholder="Your Message"
                value={formData.message}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, message: e.target.value }))
                }
                className="p-2 border rounded-lg h-24 bg-gray-700 text-white"
                required
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="border border-yellow-500 text-yellow-500 px-4 py-2 rounded-lg hover:bg-yellow-500 hover:text-black disabled:opacity-50"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
      </section>

      <section>
        <QuoteAndCommittees />
      </section>

      <footer className="bg-gray-800 py-6 text-center">
        <Footer />
      </footer>
    </div>
  );
};

export default Homepage;
