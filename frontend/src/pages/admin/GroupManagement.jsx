import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { FaTrash, FaPlus } from "react-icons/fa";
import { getData, deleteData, postData } from "../../services/api";

const GroupsAdminPanel = () => {
	const navigate = useNavigate();
	const [groups, setGroups] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [showDialog, setShowDialog] = useState(false);
	const [newGroupName, setNewGroupName] = useState("");
	const [confirmDelete, setConfirmDelete] = useState({
		show: false,
		id: null,
		name: "",
	});

	const fetchGroups = async () => {
		setIsLoading(true);
		try {
			const response = await getData("users/groups/");
			setGroups(response);
		} catch (error) {
			setError("خطا در دریافت اطلاعات");
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		fetchGroups();
	}, []);

	const handleDeleteGroup = async (id) => {
		try {
			await deleteData(`users/groups/${id}/`);
			fetchGroups();
		} catch (error) {
			setError("خطا در حذف گروه");
		}
		setConfirmDelete({ show: false, id: null, name: "" });
	};

	const handleAddGroup = async () => {
		if (newGroupName.trim()) {
			try {
				await postData("users/groups/", { name: newGroupName });
				fetchGroups();
				setShowDialog(false);
				setNewGroupName("");
			} catch (error) {
				setError("خطا در ایجاد گروه");
			}
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 font-Dana">
			{/* Header / TopAppBar */}
			<div className="flex items-center px-4 py-3 bg-white shadow-sm">
				<button onClick={() => navigate(-1)} className="p-2">
					<IoIosArrowBack size={24} />
				</button>
				<h1 className="text-xl font-medium flex-1 text-center mr-8">
					گروه ها
				</h1>
				<button onClick={() => setShowDialog(true)} className="p-2">
					<FaPlus size={20} />
				</button>
			</div>

			{/* Content */}
			<div className="px-4 py-6">
				{isLoading ? (
					<div className="flex justify-center py-10">
						<div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
					</div>
				) : (
					<div className="space-y-4">
						{groups.map((group) => (
							<div
								key={group.id}
								className="w-full h-[60px] bg-[#F1F5F9] shadow-sm rounded-xl flex items-center justify-between px-4 cursor-pointer"
							>
								<button
									onClick={() =>
										setConfirmDelete({
											show: true,
											id: group.id,
											name: group.name,
										})
									}
									className="text-red-500"
								>
									<FaTrash size={18} />
								</button>
								<p
									className="text-lg font-medium text-gray-800"
									onClick={() =>
										navigate(
											`/managing-group/${group.id}/${group.name}`
										)
									}
								>
									{group.name}
								</p>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Add Group Dialog */}
			{showDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-xl font-medium mb-4 text-center">
							ایجاد گروه جدید
						</h2>
						<input
							type="text"
							value={newGroupName}
							onChange={(e) => setNewGroupName(e.target.value)}
							placeholder="نام گروه"
							className="w-full border border-gray-300 rounded-lg p-3 mb-4 text-right"
						/>
						<div className="flex justify-between">
							<button
								onClick={handleAddGroup}
								disabled={!newGroupName.trim()}
								className={`px-4 py-2 rounded-md ${
									newGroupName.trim()
										? "bg-blue-500 text-white"
										: "bg-gray-300 text-gray-500"
								}`}
							>
								ایجاد
							</button>
							<button
								onClick={() => {
									setShowDialog(false);
									setNewGroupName("");
								}}
								className="px-4 py-2 text-gray-500"
							>
								لغو
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Confirm Delete Dialog */}
			{confirmDelete.show && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-xl font-medium mb-4 text-center">
							حذف گروه
						</h2>
						<p className="text-center mb-6">
							آیا می‌خواهید گروه "{confirmDelete.name}" را پاک
							کنید؟
						</p>
						<div className="flex justify-between">
							<button
								onClick={() =>
									handleDeleteGroup(confirmDelete.id)
								}
								className="px-4 py-2 rounded-md bg-red-500 text-white"
							>
								تایید
							</button>
							<button
								onClick={() =>
									setConfirmDelete({
										show: false,
										id: null,
										name: "",
									})
								}
								className="px-4 py-2 text-gray-500"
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

export default GroupsAdminPanel;
