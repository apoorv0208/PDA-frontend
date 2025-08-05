import { useEffect, useState } from "react";
import BackgroundAnimation from "./BackgroundAnimation";
import PDADesign from "./PDACenterDesign";

export default function PDASection() {
  const [angle, setAngle] = useState(0);
  const [resources, setResources] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [contests, setContests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setAngle((prevAngle) => prevAngle + 0.5);
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const fetchResources = async () => {
    const url = "/api/resources";
    console.log("Attempting to fetch resources from:", url);

    try {
      setIsLoading(true);
      const response = await fetch(url);
      console.log("Response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      console.log("Received resources data:", data);
      setResources(data);
      setShowResourcesModal(true);
    } catch (error) {
      console.error("Error details:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const fetchQuizzes = async () => {
    const url = "/api/quizzes";
    console.log("Attempting to fetch quizzes from:", url);

    try {
      setIsLoading(true);
      const response = await fetch(url);
      console.log("Response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      console.log("Received quizzes data:", data);
      setQuizzes(data);
    } catch (error) {
      console.error("Error details:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchContests = async () => {
    const url = "/api/contests";
    console.log("Attempting to fetch contests from:", url);

    try {
      setIsLoading(true);
      const response = await fetch(url);
      console.log("Response status:", response.status);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      console.log("Received contests data:", data);
      setContests(data);
    } catch (error) {
      console.error("Error details:", error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const closeAllModals = () => {
    setResources([]);
    setQuizzes([]);
    setContests([]);
    setError(null);
    setShowResourcesModal(false);
    setExpandedId(null);
  };

  const rx = 450;
  const ry = 290;
  const boxes = [
    {
      text: "Crave a challenge? Try the QUIZ!",
      button: "QUIZ",
      onClick: fetchQuizzes,
    },
    {
      text: "Ready to compete? Join the CONTEST!",
      button: "Contest",
      onClick: fetchContests,
    },
    { text: "Need direction? Explore GUIDANCE!", button: "Guidance" },
    {
      text: "Seeking knowledge? Check out RESOURCES!",
      button: "Resources",
      onClick: fetchResources,
    },
    {
      text: "Want to test your skills? Try a MOCK INTERVIEW!",
      button: "Mock Interview",
    },
  ];

  return (
    <section className="flex flex-col items-center justify-center h-screen relative overflow-hidden">
      <div className="absolute inset-0">
        <BackgroundAnimation />
      </div>

      <PDADesign />

      {boxes.map((box, index) => {
        const boxAngle =
          (angle + index * (360 / boxes.length)) * (Math.PI / 180);
        const x = rx * Math.cos(boxAngle);
        const y = ry * Math.sin(boxAngle);

        return (
          <div
            key={index}
            className="absolute w-72 h-36 p-4 border border-white bg-transparent rounded-lg flex flex-col items-center space-y-4 text-center hover:bg-white/20"
            style={{
              transform: `translate(${x}px, ${y}px)`,
              transition: "transform 0.1s linear",
            }}
          >
            <p className="text-white">{box.text}</p>
            <button
              className="bg-transparent border border-white text-white px-6 py-2 rounded-full hover:bg-white hover:text-black"
              onClick={box.onClick}
            >
              {box.button}
            </button>
          </div>
        );
      })}

      {/* Loading State */}
      {isLoading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 p-8 rounded-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white mx-auto"></div>
            <p className="text-white mt-4">Loading...</p>
          </div>
        </div>
      )}

      {/* Error Modal */}
      {error && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 p-8 rounded-lg w-1/2">
            <h2 className="text-2xl font-bold text-red-500 mb-4 text-center">
              Error
            </h2>
            <p className="text-white mb-4">{error}</p>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 w-full"
              onClick={() => setError(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Resources Modal */}
      {showResourcesModal && resources.length > 0 && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 p-8 rounded-lg w-1/2 max-h-[80vh] overflow-y-auto flex flex-col items-center">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">
              Resources
            </h2>
            <div className="w-full">
              {resources.map((resource) => (
                <div
                  key={resource.id}
                  className="bg-gray-700 text-white p-4 rounded-lg mb-4"
                >
                  <div
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => toggleExpand(resource.id)}
                  >
                    <h3 className="text-xl font-semibold">{resource.title}</h3>
                    {expandedId === resource.id ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 15l7-7 7 7"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    )}
                  </div>

                  {expandedId === resource.id && (
                    <div className="mt-4 space-y-4">
                      <p className="text-gray-300">{resource.content}</p>

                      {resource.articleLinks &&
                        resource.articleLinks.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-lg font-medium mb-2 flex items-center">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                />
                              </svg>
                              Articles
                            </h4>
                            <div className="space-y-2">
                              {resource.articleLinks.map((article) => (
                                <div
                                  key={article.id}
                                  className="bg-gray-600 p-3 rounded flex justify-between items-center"
                                >
                                  <span>Article {article.id}</span>
                                  <button
                                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 text-sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(article.link, "_blank");
                                    }}
                                  >
                                    Read
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {resource.youtubeLinks &&
                        resource.youtubeLinks.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-lg font-medium mb-2 flex items-center">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5 mr-2"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              Videos
                            </h4>
                            <div className="space-y-2">
                              {resource.youtubeLinks.map((video) => (
                                <div
                                  key={video.id}
                                  className="bg-gray-600 p-3 rounded flex justify-between items-center"
                                >
                                  <span>Video {video.id}</span>
                                  <button
                                    className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(video.link, "_blank");
                                    }}
                                  >
                                    Watch
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 w-full mt-4"
              onClick={closeAllModals}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Quizzes Modal */}
      {quizzes.length > 0 && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 p-8 rounded-lg w-1/2 max-h-[80vh] overflow-y-auto flex flex-col items-center">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">
              Quizzes
            </h2>
            <div className="w-full">
              {quizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="bg-gray-700 text-white p-4 rounded-lg mb-2 flex justify-between items-center"
                >
                  <span>{quiz.title}</span>
                  <button
                    className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700"
                    onClick={() => {
                      // Try other possible property names
                      const url =
                        quiz.link || quiz.url || quiz.quizLink || quiz.quizUrl;
                      if (url) {
                        window.open(url, "_blank");
                      } else {
                        console.error("No URL found for quiz:", quiz);
                        alert("Sorry, no URL is available for this quiz.");
                      }
                    }}
                  >
                    Take Quiz
                  </button>
                </div>
              ))}
            </div>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 w-full mt-4"
              onClick={closeAllModals}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Contest Modal */}
      {contests.length > 0 && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-gray-800 p-8 rounded-lg w-1/2 max-h-[80vh] overflow-y-auto flex flex-col items-center">
            <h2 className="text-2xl font-bold text-white mb-4 text-center">
              Contests
            </h2>
            <div className="w-full">
              {contests.map((contest) => (
                <div
                  key={contest.id}
                  className="bg-gray-700 text-white p-4 rounded-lg mb-2 flex justify-between items-center"
                >
                  <span>{contest.title}</span>
                  <button
                    className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700"
                    onClick={() => window.open(contest.link, "_blank")}
                  >
                    Take Contest
                  </button>
                </div>
              ))}
            </div>
            <button
              className="bg-red-600 text-white px-4 py-2 rounded-full hover:bg-red-700 w-full mt-4"
              onClick={closeAllModals}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
