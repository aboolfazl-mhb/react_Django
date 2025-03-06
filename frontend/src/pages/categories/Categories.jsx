import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoMenu } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import { FaFolderOpen } from "react-icons/fa6";
import { BsThreeDotsVertical } from "react-icons/bs"; // اضافه کردن آیکن سه نقطه
// files
import { getData, postData, deleteData } from "../../services/api"; // Your existing getData function

// DeleteModal Component
const DeleteModal = ({ isOpen, onClose, onConfirm }) => {
	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
			<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
				<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
					حذف دسته
				</h2>
				<p className="text-right text-gray-600 mb-6">
					آیا از حذف این دسته مطمئن هستید؟
				</p>
				<div className="flex justify-between">
					<button
						onClick={onConfirm}
						className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
					>
						تایید
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 text-gray-500 border border-gray-500 rounded-lg hover:bg-gray-100"
					>
						لغو
					</button>
				</div>
			</div>
		</div>
	);
};

const Categories = () => {
	const navigate = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false); // Dropdown state
	const [modalOpen, setModalOpen] = useState(false); // Modal state
	const [newCategoryName, setNewCategoryName] = useState(""); // Input state for new category name
	const menuRef = useRef(null);
	const [categories, setCategories] = useState([]);
	const [expandedFolders, setExpandedFolders] = useState({});

	const [selectedCategoryId, setSelectedCategoryId] = useState(null);
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);

	const handleDeleteCategory = async () => {
		try {
			await deleteData(`leitner/decks/${selectedCategoryId}/`);
			// بروزرسانی لیست دسته‌ها
			setCategories(
				categories.filter((cat) => cat.id !== selectedCategoryId)
			);
			// بستن مودال و ریست کردن selectedCategoryId
			setDeleteModalOpen(false);
			setSelectedCategoryId(null);
			alert("دسته با موفقیت حذف شد!");
		} catch (error) {
			console.error("Error deleting category:", error);
			alert("خطا در حذف دسته. لطفاً مجدداً تلاش کنید.");
		}
	};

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

	const groupCategories = (categories) => {
		const grouped = {};

		categories.forEach((category) => {
			if (category.name.startsWith("/")) {
				const [, folder, subCategory] = category.name.split("/");
				if (!grouped[folder]) {
					grouped[folder] = [];
				}
				grouped[folder].push({
					name: subCategory,
					id: category.id,
					group: category.group,
				});
			} else {
				if (!grouped["بدون دسته"]) {
					grouped["بدون دسته"] = [];
				}
				grouped["بدون دسته"].push({
					name: category.name,
					id: category.id,
					group: category.group,
				});
			}
		});

		return grouped;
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
									setModalOpen(true);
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

				<h1 className="text-lg font-bold text-right flex-grow">
					دسته‌ها
				</h1>
			</div>

			{/* Categories List */}
			<div className="p-4 text-right" dir="rtl">
				{Object.entries(groupCategories(categories)).map(
					([folder, items]) => (
						<div
							key={folder}
							className="mb-4 bg-[#FFE4B5] rounded-lg p-4 cursor-pointer"
							onClick={() =>
								setExpandedFolders((prev) => ({
									...prev,
									[folder]: !prev[folder],
								}))
							}
						>
							<div className="flex items-center gap-2">
								<FaFolderOpen className="text-2xl text-yellow-600" />
								<span className="mr-2">{folder}</span>
							</div>

							{expandedFolders[folder] && (
								<div className="mt-4 space-y-2">
									{items.map((item) => (
										<div
											key={item.id}
											className={`p-3 rounded-lg ${
												item.group?.length
													? "bg-[#B0E57C] cursor-not-allowed"
													: "bg-white cursor-pointer"
											} shadow text-right relative`}
										>
											<div className="flex justify-between items-center">
												<span
													onClick={(e) => {
														e.stopPropagation();
														if (
															item.group?.length
														) {
															alert(
																"نمی‌توانید به دسته کلمه‌ای اضافه کنید زیرا مربوط به ادمین است."
															);
														} else {
															navigate(
																`/add-card?deckId=${item.id}`
															);
														}
													}}
												>
													{item.name}
												</span>
												<button
													onClick={(e) => {
														e.stopPropagation();
														if (
															!item.group?.length
														) {
															setSelectedCategoryId(
																item.id
															);
															setDeleteModalOpen(
																true
															);
														}
													}}
													className={`p-2 ${
														item.group?.length
															? "hidden"
															: ""
													}`}
												>
													<BsThreeDotsVertical />
												</button>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					)
				)}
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

			{/* Delete Modal */}
			<DeleteModal
				isOpen={deleteModalOpen}
				onClose={() => {
					setDeleteModalOpen(false);
					setSelectedCategoryId(null);
				}}
				onConfirm={handleDeleteCategory}
			/>
		</div>
	);
};

export default Categories;
