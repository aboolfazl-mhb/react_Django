import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getData, deleteData, postData } from "../../services/api";
import { FaTrash } from "react-icons/fa";
import { IoIosArrowBack } from "react-icons/io";

const Admin = () => {
	const navigate = useNavigate();
	const [groups, setGroups] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [showModal, setShowModal] = useState(false);
	const [newGroupName, setNewGroupName] = useState("");

	const fetchGroups = async () => {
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

	const handleDeleteGroup = async (groupId) => {
		if (window.confirm("آیا از حذف این گروه اطمینان دارید؟")) {
			try {
				await deleteData(`users/groups/${groupId}/`);
				setGroups(groups.filter((group) => group.id !== groupId));
			} catch (error) {
				setError("خطا در حذف گروه");
			}
		}
	};

	const handleCreateGroup = async () => {
		try {
			console.log(newGroupName);
			await postData("users/groups/", {
				name: newGroupName,
			});
			fetchGroups();
			setShowModal(false);
			setNewGroupName("");
		} catch (error) {
			setError("خطا در ایجاد گروه");
		}
	};

	return (
		<div className="min-h-screen bg-[#1C2A1C] text-white font-Dana relative">
			{/* Header */}
			<div className="flex items-center justify-between px-4 py-3 bg-[#1C2A1C]">
				<button
					onClick={() => setShowModal(true)}
					className="text-2xl font-light"
				>
					+
				</button>
				<h1 className="text-lg">گروه ها</h1>
			</div>

			{/* Error Message */}
			{error && (
				<div className="px-4 py-2 text-red-400 text-center">
					{error}
				</div>
			)}

			{/* Groups List */}
			{isLoading ? (
				<div className="text-center py-4">در حال بارگذاری...</div>
			) : (
				<div className="px-4 py-2 space-y-3">
					{groups.map((group) => (
						<div
							key={group.id}
							className="flex justify-between items-center p-4 bg-[#263726] rounded-xl cursor-pointer"
							onClick={() =>
								navigate(`/group-management/${group.id}`)
							}
						>
							<button
								onClick={() => handleDeleteGroup(group.id)}
								className="text-[#FF9494]"
							>
								<FaTrash size={18} />
							</button>
							<div className="flex-1 text-lg text-right cursor-pointer">
								{group.name}
							</div>
							{console.log(group)}
						</div>
					))}
				</div>
			)}

			{/* Create Group Modal */}
			{showModal && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
					<div className="bg-[#263726] p-6 rounded-xl w-[90%] max-w-md">
						<h2 className="text-xl text-center mb-6">
							ایجاد گروه جدید
						</h2>
						<input
							type="text"
							placeholder="نام گروه"
							value={newGroupName}
							onChange={(e) => setNewGroupName(e.target.value)}
							className="w-full p-3 mb-6 bg-[#1C2A1C] rounded-lg text-right text-white placeholder-gray-400 focus:outline-none"
						/>
						<div className="flex justify-between gap-4">
							<button
								onClick={handleCreateGroup}
								disabled={!newGroupName}
								className={`px-6 py-2 rounded-full ${
									newGroupName
										? "bg-[#90B290] text-black"
										: "bg-gray-500 cursor-not-allowed"
								}`}
							>
								ایجاد
							</button>
							<button
								onClick={() => {
									setShowModal(false);
									setNewGroupName("");
								}}
								className="text-gray-400"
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

export default Admin;
