// src/hooks/useMenu.js
import { useState, useEffect, useMemo } from "react";
import menuApi from "../api/menuApi";
import { useParams } from "react-router-dom";

export default function useMenu() {
  // FIXED: use username instead of restaurantId
  const { username } = useParams();
  const RESTAURANT_ID = username;

  // Core states
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statuses] = useState(["All Statuses", "Available", "Unavailable"]);
  const [statistics, setStatistics] = useState(null);

  // UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [sortBy, setSortBy] = useState("name-asc");

  // Loading + error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ------------------------------------------------------------
    1️⃣ Fetch menu
  ------------------------------------------------------------ */
  const fetchMenu = async () => {
    if (!RESTAURANT_ID) return;

    setLoading(true);
    setError(null);

    try {
      const res = await menuApi.getMenu(RESTAURANT_ID);
      const data = res.data.data ?? {};
      const list = data.dishes ?? [];

      setDishes(list);

      setCategories([
        "All Categories",
        ...new Set(list.map((d) => d.category || "Uncategorized")),
      ]);

      setStatistics({
        total: list.length,
        available: list.filter((d) => d.available).length,
        byStatus: {
          ready: list.length,
          processing: 0,
        },
      });

      setLoading(false);
    } catch (e) {
      console.error("Menu fetch error:", e);
      setError("Failed to load menu");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [RESTAURANT_ID]);

  /* ------------------------------------------------------------
    2️⃣ Debounce search
  ------------------------------------------------------------ */
  useEffect(() => {
    const delay = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);

    return () => clearTimeout(delay);
  }, [searchQuery]);

  /* ------------------------------------------------------------
    3️⃣ Filtering + Sorting
  ------------------------------------------------------------ */
  const filteredDishes = useMemo(() => {
    if (loading) return [];

    let list = [...dishes];

    // search
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter((d) => d.name.toLowerCase().includes(q));
    }

    // category
    if (selectedCategory !== "All Categories") {
      list = list.filter((d) => d.category === selectedCategory);
    }

    // availability
    if (selectedStatus !== "All Statuses") {
      const shouldBe = selectedStatus === "Available";
      list = list.filter((d) => d.available === shouldBe);
    }

    // sort
    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "name-desc":
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        list.sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [dishes, debouncedSearch, selectedCategory, selectedStatus, sortBy, loading]);

  /* ------------------------------------------------------------
    4️⃣ Toggle availability
  ------------------------------------------------------------ */
  const toggleAvailability = async (dishId) => {
    const previousState = dishes;

    setDishes((prev) =>
      prev.map((d) =>
        d._id === dishId ? { ...d, available: !d.available } : d
      )
    );

    try {
      const res = await menuApi.toggleAvailability(RESTAURANT_ID, dishId);
      const updatedAvailable = res.data.data.available;

      setDishes((prev) =>
        prev.map((d) =>
          d._id === dishId ? { ...d, available: updatedAvailable } : d
        )
      );

      setStatistics((prev) => ({
        ...prev,
        available: updatedAvailable
          ? prev.available + 1
          : prev.available - 1,
      }));
    } catch (err) {
      console.error("toggleAvailability error:", err);
      setDishes(previousState);
    }
  };

  /* ------------------------------------------------------------
    5️⃣ Delete dish
  ------------------------------------------------------------ */
  const deleteDish = async (dishId) => {
    const previous = dishes;

    setDishes((prev) => prev.filter((d) => d._id !== dishId));

    try {
      await menuApi.deleteDish(RESTAURANT_ID, dishId);
    } catch (err) {
      console.error("Delete error:", err);
      setDishes(previous);
    }
  };

  /* ------------------------------------------------------------
    6️⃣ Refresh on tab focus
  ------------------------------------------------------------ */
  useEffect(() => {
    function onFocus() {
      fetchMenu();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [RESTAURANT_ID]);

  /* ------------------------------------------------------------
    7️⃣ Clear filters
  ------------------------------------------------------------ */
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setSelectedStatus("All Statuses");
    setSortBy("name-asc");
  };

  return {
    loading,
    error,
    dishes,
    filteredDishes,
    categories,
    statuses,
    statistics,
    searchQuery,
    selectedCategory,
    selectedStatus,
    sortBy,
    setSearchQuery,
    setSelectedCategory,
    setSelectedStatus,
    setSortBy,
    toggleAvailability,
    deleteDish,
    clearFilters,
  };
}
