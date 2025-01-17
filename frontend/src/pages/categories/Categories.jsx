import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoMenu } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
// files
import { getData, postData } from "../../services/api"; // Your existing getData function

const Categories = () => {
	const navigate = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false); // Dropdown state
	const [modalOpen, setModalOpen] = useState(false); // Modal state
	const [newCategoryName, setNewCategoryName] = useState(""); // Input state for new category name
	const menuRef = useRef(null);
	const [categories, setCategories] = useState([]);

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (menuRef.current && !menuRef.current.contains(event.target)) {
				setMenuOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	// Handle creating a new category
	const handleCreateCategory = async () => {
		if (newCategoryName.trim()) {
			try {
				// Create the request body
				const requestBody = { name: newCategoryName };

				// Send the POST request to create the new category (deck)
				const response = await postData("leitner/decks/", requestBody); // POST API endpoint

				// Update categories list with the new category
				setCategories((prev) => [...prev, response]);

				// Clear the input and close the modal
				setNewCategoryName("");
				setModalOpen(false);

				alert("دسته جدید با موفقیت ایجاد شد!");
			} catch (err) {
				console.error("Error creating category:", err);
				alert("خطا در ایجاد دسته. لطفاً مجددا تلاش کنید.");
			}
		} else {
			alert("لطفاً نام دسته را وارد کنید.");
		}
	};

	// Function to fetch categories from the backend
	const fetchCategories = async () => {
		try {
			const response = await getData("leitner/decks/");
			setCategories(response);
		} catch (err) {
			console.error("Error fetching categories:", err);
		}
	};

	// Fetch categories when the component loads
	useEffect(() => {
		// Check if the user is logged in (assume authToken is stored in localStorage)
		const authToken = localStorage.getItem("authToken");

		if (!authToken) {
			// If not logged in, redirect to the login page
			navigate("/");
			return;
		}

		fetchCategories();
	}, []);

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="relative flex items-center justify-between px-4 py-3 bg-white shadow-md">
				{/* Menu Icon on the Left */}
				<div className="relative" ref={menuRef}>
					<button
						onClick={() => setMenuOpen((prev) => !prev)}
						className="text-gray-800 text-xl"
					>
						<IoMenu />
					</button>

					{/* Dropdown Menu */}
					{menuOpen && (
						<div className="absolute left-0 mt-2 w-[250px] bg-gray-100 shadow-lg rounded-lg p-2 z-50">
							<button
								className="flex items-center justify-end gap-x-2 w-full px-3 py-2 text-gray-800 hover:bg-gray-200 rounded-lg"
								onClick={() => {
									setMenuOpen(false);
									setModalOpen(true); // Open modal
								}}
							>
								<span>ساخت دسته جدید</span>
								<span className="flex items-center">
									<AiOutlinePlus />
								</span>
							</button>
							<button
								className="flex items-center justify-end gap-x-2 w-full px-3 py-2 text-gray-800 hover:bg-gray-200 rounded-lg"
								onClick={() => {
									setMenuOpen(false);
									navigate("/upload-excel");
								}}
							>
								<span>اضافه کردن فصل از اکسل</span>
								<span className="flex items-center">
									<SiMicrosoftexcel />
								</span>
							</button>
						</div>
					)}
				</div>

				{/* Title on the Right */}
				<h1 className="text-lg font-bold text-right flex-grow">
					دسته‌ها
				</h1>
			</div>

			{/* Categories List */}
			<div className="p-4">
				{categories.map((category) => (
					<button
						key={category.id}
						className="w-full p-4 mb-4 
                 bg-blue-50        /* Light background for distinction */
                 text-right text-gray-800 
                 rounded-lg shadow-md 
                 hover:bg-blue-100 /* Slightly darker background on hover */"
						onClick={() =>
							navigate(`/add-card?deckId=${category.id}`)
						} // Pass deckId as query param
					>
						{category.name}
					</button>
				))}
			</div>

			{/* Modal for Creating New Category */}
			{modalOpen && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
							ایجاد دسته جدید
						</h2>
						<input
							type="text"
							placeholder="نام دسته"
							value={newCategoryName}
							onChange={(e) => setNewCategoryName(e.target.value)}
							className="w-full p-3 bg-white border border-gray-300 rounded-md text-right text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200"
						/>
						<div className="flex justify-between mt-6">
							<button
								onClick={handleCreateCategory}
								className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
							>
								ایجاد
							</button>
							<button
								onClick={() => setModalOpen(false)}
								className="px-6 py-2 text-blue-500 border border-blue-500 rounded-lg hover:bg-blue-100"
							>
								لغو
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default Categories;
