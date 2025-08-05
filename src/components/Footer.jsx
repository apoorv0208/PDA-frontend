import React, { useEffect, useState } from "react";
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa";
import axios from "axios";

const Footer = () => {
  const [visitCount, setVisitCount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if this is a new session
    const checkAndIncrementVisit = async () => {
      const hasVisited = sessionStorage.getItem("hasVisitedPDA");

      try {
        let response;

        if (!hasVisited) {
          // First visit in this session - increment counter
          response = await axios.post("/api/visits/increment");
          // Mark this session as having visited
          sessionStorage.setItem("hasVisitedPDA", "true");
        } else {
          // Already visited in this session - just fetch the current count
          response = await axios.get("/api/visits/count");
        }

        setVisitCount(response.data.count);
        setLoading(false);
      } catch (error) {
        console.error("Failed to handle visit count:", error);
        // Fallback to just fetching in case of error
        try {
          const countResponse = await axios.get("/api/visits/count");
          setVisitCount(countResponse.data.count);
        } catch (fetchError) {
          console.error("Also failed to fetch count:", fetchError);
          // If all fails, show a default number
          setVisitCount(0);
        }
        setLoading(false);
      }
    };

    checkAndIncrementVisit();
  }, []);

  // Convert number to array of digits for display
  const renderDigits = () => {
    // Show loading state with animated dots
    if (loading) {
      return Array(6)
        .fill(0)
        .map((_, index) => (
          <span
            key={index}
            className="bg-black px-2 py-1 rounded animate-pulse"
          >
            •
          </span>
        ));
    }

    // If we have a count value, display it
    if (visitCount !== null) {
      // Convert count to string and pad with zeros to ensure at least 6 digits
      const countStr = String(visitCount).padStart(6, "0");

      return countStr.split("").map((digit, index) => (
        <span key={index} className="bg-black px-2 py-1 rounded">
          {digit}
        </span>
      ));
    }

    // Fallback if something went really wrong
    return Array(6)
      .fill(0)
      .map((_, index) => (
        <span key={index} className="bg-black px-2 py-1 rounded">
          0
        </span>
      ));
  };

  return (
    <footer className="bg-gray-800 text-white min-h-[80px] py-4 px-6 flex flex-col md:flex-row justify-between items-center relative">
      {/* Left Section */}
      <div className="flex items-center space-x-3">
        <h3 className="text-lg font-semibold">
          Professional Development Activity
        </h3>
        <div className="w-[2px] h-6 bg-gray-500"></div>
        <p className="text-sm text-gray-400">© 2025 PDA — @pict</p>
      </div>

      {/* Center Section - Page View Counter (Now perfectly centered) */}
      <div className="absolute left-1/2 transform -translate-x-1/2 text-center text-gray-400">
        <p className="text-sm">This page was viewed</p>
        <div className="flex space-x-1 justify-center text-green-400 text-xl font-mono">
          {renderDigits()}
        </div>
        <p className="text-sm">times</p>
      </div>

      {/* Right Section - Social Media Icons */}
      <div className="flex space-x-4 text-xl text-gray-300">
        <a
          href="https://www.facebook.com/PICTOfficial/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaFacebookF className="hover:text-white cursor-pointer" />
        </a>

        <a
          href="https://x.com/punepict?lang=en&mx=2"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaTwitter className="hover:text-white cursor-pointer" />
        </a>

        <a
          href="https://www.instagram.com/pict.pune/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaInstagram className="hover:text-white cursor-pointer" />
        </a>

        <a
          href="https://in.linkedin.com/school/pune-institute-of-computer-technology/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <FaLinkedin className="hover:text-white cursor-pointer" />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
