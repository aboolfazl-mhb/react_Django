import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { IoMenu } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import { FaFolderOpen } from "react-icons/fa6";
import { MdEdit } from "react-icons/md";
import { BsThreeDotsVertical } from "react-icons/bs"; // اضافه کردن آیکن سه نقطه
// files
import { getData, postData, deleteData, patchData } from "../../services/api"; // Your existing getData function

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

	const [isInGroup, setIsInGroup] = useState(false);
	const [selectedGroup, setSelectedGroup] = useState(null);
	const [newGroupName, setNewGroupName] = useState("");
	const [existingGroups, setExistingGroups] = useState([]);

	const [showEditModal, setShowEditModal] = useState(false);
	const [editingCategory, setEditingCategory] = useState(null);
	const [selectedGroupForEdit, setSelectedGroupForEdit] = useState(null);
	const [isInGroupForEdit, setIsInGroupForEdit] = useState(false);
	const [newGroupNameForEdit, setNewGroupNameForEdit] = useState("");

	const [isAdmin, setIsAdmin] = useState(false);

	const checkAdminStatus = async () => {
		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin || false);
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		}
	};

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
	const handleCreateCategory = async (categoryName) => {
		if (categoryName.trim()) {
			try {
				const requestBody = { name: categoryName };
				const response = await postData("leitner/decks/", requestBody);
				setCategories((prev) => [...prev, response]);
				setModalOpen(false);
				setNewCategoryName("");
				setNewGroupName("");
				setSelectedGroup(null);
				setIsInGroup(false);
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

	const handleEdit = async (
		categoryId,
		oldName,
		newName,
		newGroupName,
		isInGroup
	) => {
		try {
			// ساخت مسیر جدید
			const newPath =
				isInGroup && newGroupName
					? `/${newGroupName}/${newName}`
					: newName;

			console.log(
				`Renaming category ${categoryId} from '${oldName}' to '${newPath}'`
			);

			// ارسال درخواست PATCH با axios
			await patchData(`leitner/decks/${categoryId}/`, {
				name: newPath,
			});

			// به‌روزرسانی موفق
			await fetchCategories();
			setShowEditModal(false);
			alert("دسته با موفقیت ویرایش شد!");
		} catch (error) {
			console.error("Error editing category:", error);

			if (axios.isAxiosError(error)) {
				// خطاهای axios
				if (error.response) {
					// سرور پاسخ داد اما با کد وضعیت خطا
					switch (error.response.status) {
						case 400:
							alert("داده‌های ارسالی نامعتبر است");
							break;
						case 401:
							alert(
								"نشست شما منقضی شده است. لطفاً دوباره وارد شوید"
							);
							// می‌توانید کاربر را به صفحه لاگین هدایت کنید
							// navigate('/login');
							break;
						case 403:
							alert("شما دسترسی به این عملیات را ندارید");
							break;
						case 404:
							alert("دسته مورد نظر یافت نشد");
							break;
						default:
							alert(
								`خطا در ویرایش دسته: ${
									error.response.data?.message ||
									"لطفاً دوباره تلاش کنید"
								}`
							);
					}
				} else if (error.request) {
					// درخواست ارسال شد اما پاسخی دریافت نشد
					alert(
						"خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید"
					);
				} else {
					// خطا در تنظیم درخواست
					alert("خطا در ارسال درخواست. لطفاً دوباره تلاش کنید");
				}
			} else {
				// سایر خطاها
				alert("خطای غیرمنتظره. لطفاً دوباره تلاش کنید");
			}
		}
	};

	useEffect(() => {
		const groups = new Set();
		categories.forEach((category) => {
			if (category.name.startsWith("/")) {
				const parts = category.name.substring(1).split("/");
				if (parts.length >= 1) {
					groups.add(parts[0]);
				}
			}
		});
		setExistingGroups(Array.from(groups));
	}, [categories]);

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
		checkAdminStatus();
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
												item.group?.length && !isAdmin
													? "bg-[#B0E57C] cursor-not-allowed"
													: "bg-white cursor-pointer"
											} shadow text-right relative`}
										>
											<div className="flex justify-between items-center">
												<span
													onClick={(e) => {
														e.stopPropagation();
														if (
															item.group
																?.length &&
															!isAdmin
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
												<div className="flex items-center">
													<button
														onClick={(e) => {
															e.stopPropagation();
															setEditingCategory(
																item
															);
															setShowEditModal(
																true
															);
														}}
														className={`p-2 text-blue-600 hover:text-blue-800 ${
															item.group
																?.length &&
															!isAdmin
																? "hidden"
																: ""
														}`}
													>
														<MdEdit size={20} />
													</button>
													<button
														onClick={(e) => {
															e.stopPropagation();
															if (
																!item.group
																	?.length ||
																isAdmin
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
															item.group
																?.length &&
															!isAdmin
																? "hidden"
																: ""
														}`}
													>
														<BsThreeDotsVertical />
													</button>
												</div>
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
						<h2 className="text-lg font-bold text-gray-800 mb-4">
							ایجاد دسته جدید
						</h2>

						{/* Text Input for Category Name */}
						<div className="mb-4">
							<input
								type="text"
								placeholder="نام دسته"
								value={newCategoryName}
								onChange={(e) =>
									setNewCategoryName(e.target.value)
								}
								className="w-full p-3 bg-transparent border-2 border-blue-500/50 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none"
							/>
						</div>

						{/* Checkbox for Group Selection */}
						<div
							className="flex items-center justify-end gap-2 mb-4 cursor-pointer"
							onClick={() => setIsInGroup(!isInGroup)}
						>
							<input
								type="checkbox"
								checked={isInGroup}
								onChange={(e) => setIsInGroup(e.target.checked)}
								className="w-4 h-4 text-blue-600 cursor-pointer"
							/>
							<span className="mr-2 text-gray-700">
								اضافه کردن به گروه
							</span>
						</div>

						{/* Group Selection Section */}
						{isInGroup && (
							<div className="mb-4">
								{/* New Group Input */}
								{!selectedGroup && (
									<input
										type="text"
										placeholder="نام گروه جدید"
										value={newGroupName}
										onChange={(e) => {
											setNewGroupName(e.target.value);
											setSelectedGroup(null);
										}}
										className="w-full p-3 mb-4 bg-transparent border-2 border-blue-500/50 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none"
									/>
								)}

								{/* Existing Groups List */}
								<div className="max-h-[200px] overflow-y-auto border border-gray-300 rounded-lg">
									{existingGroups.map((group) => (
										<div
											key={group}
											className="flex items-center justify-end gap-2 p-2 hover:bg-gray-100 cursor-pointer"
											onClick={() => {
												setSelectedGroup(group);
												setNewGroupName("");
											}}
										>
											<input
												type="radio"
												checked={
													selectedGroup === group
												}
												onChange={() => {
													setSelectedGroup(group);
													setNewGroupName("");
												}}
												className="w-4 h-4 text-blue-600"
											/>
											<span className="mr-2">
												{group}
											</span>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Action Buttons */}
						<div className="flex justify-between mt-6">
							<button
								onClick={() => {
									const finalGroupName =
										newGroupName || selectedGroup;
									const finalCategoryName =
										isInGroup && finalGroupName
											? `/${finalGroupName}/${newCategoryName}`
											: newCategoryName;

									handleCreateCategory(finalCategoryName);
								}}
								disabled={!newCategoryName}
								className={`px-6 py-2 rounded-lg ${
									newCategoryName
										? "bg-blue-500 text-white hover:bg-blue-600"
										: "bg-gray-300 text-gray-500 cursor-not-allowed"
								}`}
							>
								ایجاد
							</button>
							<button
								onClick={() => {
									setModalOpen(false);
									setNewCategoryName("");
									setNewGroupName("");
									setSelectedGroup(null);
									setIsInGroup(false);
								}}
								className="px-6 py-2 text-gray-500 hover:text-gray-700"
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

			{/* Edit Modal */}
			{showEditModal && editingCategory && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
							ویرایش گروه فصل
						</h2>

						{/* Group Selection Section */}
						<div className="mb-4">
							<p className="text-right mb-2">:انتخاب گروه</p>

							{/* New Group Input */}
							{!selectedGroupForEdit && (
								<input
									type="text"
									placeholder="نام گروه جدید"
									value={newGroupNameForEdit}
									onChange={(e) => {
										setNewGroupNameForEdit(e.target.value);
										setSelectedGroupForEdit(null);
									}}
									className="w-full p-3 mb-4 bg-transparent border-2 border-blue-500/50 rounded-xl text-right"
								/>
							)}

							{/* Existing Groups List */}
							<div className="max-h-[200px] overflow-y-auto border border-gray-300 rounded-lg">
								{existingGroups.map((group) => (
									<div
										key={group}
										className="flex items-center justify-end gap-2 p-2 hover:bg-gray-100 cursor-pointer"
										onClick={() => {
											setSelectedGroupForEdit(group);
											setNewGroupNameForEdit("");
										}}
									>
										<input
											type="radio"
											checked={
												selectedGroupForEdit === group
											}
											onChange={() => {
												setSelectedGroupForEdit(group);
												setNewGroupNameForEdit("");
											}}
											className="ml-2"
										/>
										<span>{group}</span>
									</div>
								))}
							</div>
						</div>

						{/* Action Buttons */}
						<div className="flex justify-between mt-6">
							<button
								onClick={() => {
									const finalGroupName =
										newGroupNameForEdit ||
										selectedGroupForEdit;
									const currentName = editingCategory.name
										.split("/")
										.pop();

									handleEdit(
										editingCategory.id,
										currentName,
										currentName,
										finalGroupName,
										finalGroupName != null
									);
								}}
								className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
							>
								تایید
							</button>
							<button
								onClick={() => {
									setShowEditModal(false);
									setEditingCategory(null);
									setSelectedGroupForEdit(null);
									setNewGroupNameForEdit("");
								}}
								className="px-6 py-2 text-gray-500 hover:text-gray-700"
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
