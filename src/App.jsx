import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const fetchBooks = async (reset = false) => {
    if (!query.trim()) {
      setError("Please enter a search term!");
      setBooks([]);
      return;
    }

    setLoading(true);
    setError("");

    const startIndex = reset ? 0 : page * 12;

    try {
      const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${query}&startIndex=${startIndex}&maxResults=12`
      );
      const data = await res.json();

      if (!data.items || data.items.length === 0) {
        if (reset) setError("No books found. Try another search!");
        setHasMore(false);
      } else {
        setBooks((prev) =>
          reset ? data.items : [...prev, ...data.items]
        );
        setHasMore(data.totalItems > startIndex + 12);
        setPage((prev) => (reset ? 1 : prev + 1));
      }
    } catch (err) {
      setError("Something went wrong. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => fetchBooks(true);
  const handleKeyDown = (e) => {
    if (e.key === "Enter") fetchBooks(true);
  };

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="min-h-screen bg-gradient-to-b from-blue-100 to-blue-200 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center p-6 transition-colors duration-300">
        {/* Header */}
        <div className="w-full max-w-5xl flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800 dark:text-blue-300 drop-shadow-sm">
            Book Finder 📚
          </h1>

          {/* Dark mode toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded-lg text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Search bar */}
        <div className="flex w-full max-w-md mb-8 shadow-md">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search for a book..."
            className="flex-1 px-4 py-2 border border-blue-400 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={handleSearch}
            className="bg-blue-500 text-white px-4 py-2 rounded-r-lg hover:bg-blue-600 transition"
          >
            Search
          </button>
        </div>

        {/* Messages */}
        {loading && (
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 mb-6">
            <span className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></span>
            <p>Loading...</p>
          </div>
        )}

        {error && !loading && (
          <p className="text-red-600 dark:text-red-400 font-medium mb-6">
            {error}
          </p>
        )}

        {/* Animated Books Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full max-w-5xl"
        >
          <AnimatePresence>
            {books.map((book) => {
              const info = book.volumeInfo;
              return (
                <motion.div
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.4 }}
                  whileHover={{ scale: 1.05 }}
                  className="bg-white dark:bg-gray-700 shadow-md rounded-xl p-4 hover:shadow-2xl transition-transform"
                >
                  <img
                    src={
                      info.imageLinks?.thumbnail ||
                      "https://via.placeholder.com/150x200?text=No+Cover"
                    }
                    alt={info.title}
                    className="w-full h-60 object-cover rounded-md mb-4"
                  />
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">
                    {info.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {info.authors?.join(", ") || "Unknown Author"}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* Load more button */}
        {hasMore && !loading && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => fetchBooks(false)}
            className="mt-10 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            Load More
          </motion.button>
        )}
      </div>
    </div>
  );
}
