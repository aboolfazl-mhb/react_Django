import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getData, postData } from "../../services/api";
import { IoIosArrowBack } from "react-icons/io";

const GroupManagement = () => {
	const { groupId } = useParams();
	console.log(groupId);
	const navigate = useNavigate();
	const [showAddUserModal, setShowAddUserModal] = useState(false);
	const [showRemoveUserModal, setShowRemoveUserModal] = useState(false);
	const [users, setUsers] = useState([]);
	const [groupUsers, setGroupUsers] = useState([]);
	const [selectedUsers, setSelectedUsers] = useState([]);
	const [searchTerm, setSearchTerm] = useState("");

	// دریافت لیست کاربران
	const fetchUsers = async () => {
		try {
			const response = await getData("users/user-list/");
			setUsers(response);
		} catch (error) {
			console.error("Error fetching users:", error);
		}
	};

	// دریافت لیست کاربران گروه
	const fetchGroupUsers = async () => {
		try {
			const response = await getData(`users/groups/${groupId}/users/`);
			console.log(response);
			setGroupUsers(response);
		} catch (error) {
			console.error("Error fetching group users:", error);
		}
	};

	useEffect(() => {
		fetchUsers();
	}, []);

	useEffect(() => {
		if (showRemoveUserModal) {
			fetchGroupUsers();
		}
	}, [showRemoveUserModal]);

	// اضافه کردن کاربران به گروه
	const handleAddUsers = async () => {
		try {
			const formData = new FormData();
			console.log(selectedUsers);

			formData.append("user_ids", JSON.stringify(selectedUsers));
			formData.append("group_id", groupId);

			const response = await postData(
				"users/add-users-to-group/",
				formData
			);
			console.log(response);
			setShowAddUserModal(false);
			setSelectedUsers([]);
		} catch (error) {
			console.error("Error adding users:", error);
		}
	};

	// حذف کاربران از گروه
	const handleRemoveUsers = async () => {
		try {
			console.log(selectedUsers);
			const response = await postData("users/remove-from-group/", {
				user_ids: JSON.stringify(selectedUsers),
				group_id: groupId,
			});
			console.log(response);
			// setShowRemoveUserModal(false);
			// setSelectedUsers([]);
		} catch (error) {
			console.error("Error removing users:", error);
		}
	};

	// Modal Component
	const Modal = ({ title, isOpen, onClose, onSave, children }) => {
		if (!isOpen) return null;

		return (
			<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
				<div className="bg-[#263726] rounded-xl w-[90%] max-w-md p-4">
					<div className="flex items-center justify-between mb-4">
						<button onClick={onClose}>
							<IoIosArrowBack />
						</button>
						<h2 className="text-lg">{title}</h2>
					</div>

					<input
						type="text"
						placeholder="جستجوی ایمیل"
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="w-full p-3 mb-4 bg-[#1C2A1C] rounded-lg text-right"
						dir="rtl"
					/>

					<div className="max-h-[400px] overflow-y-auto mb-4">
						{children}
					</div>

					<div className="flex justify-between gap-4">
						<button
							onClick={onSave}
							className="px-6 py-2 bg-[#98B895] text-black rounded-full"
						>
							ذخیره
						</button>
						<button
							onClick={onClose}
							className="px-6 py-2 text-gray-400"
						>
							انصراف
						</button>
					</div>
				</div>
			</div>
		);
	};

	return (
		<div className="min-h-screen bg-[#1C2A1C] text-white font-Dana">
			{/* Header */}
			<div className="flex items-center px-4 py-3">
				<button onClick={() => navigate(-1)} className="text-xl">
					<IoIosArrowBack />
				</button>
				<h1 className="text-lg mr-4">مدیریت گروه</h1>
			</div>

			{/* Management Buttons */}
			<div className="px-4 py-2 space-y-3">
				<button
					onClick={() => setShowAddUserModal(true)}
					className="w-full p-4 bg-[#263726] rounded-xl text-right"
				>
					اضافه کردن یوزر ها
				</button>
				<button className="w-full p-4 bg-[#263726] rounded-xl text-right">
					اضافه کردن فصل
				</button>
				<button
					onClick={() => setShowRemoveUserModal(true)}
					className="w-full p-4 bg-[#263726] rounded-xl text-right"
				>
					پاک کردن یوزر ها
				</button>
				<button className="w-full p-4 bg-[#263726] rounded-xl text-right">
					پاک کردن فصل
				</button>
				<button className="w-full p-4 bg-[#263726] rounded-xl text-right">
					وارد کردن اکسل
				</button>
			</div>

			{/* Add Users Modal */}
			<Modal
				title="اضافه کردن دانشجو به گروه"
				isOpen={showAddUserModal}
				onClose={() => setShowAddUserModal(false)}
				onSave={handleAddUsers}
			>
				{users
					.filter((user) =>
						user.email
							.toLowerCase()
							.includes(searchTerm.toLowerCase())
					)
					.map((user) => (
						<div
							key={user.id}
							className="flex items-center justify-between p-3"
						>
							<input
								type="checkbox"
								checked={selectedUsers.includes(user.id)}
								onChange={(e) => {
									if (e.target.checked) {
										setSelectedUsers([
											...selectedUsers,
											user.id,
										]);
									} else {
										setSelectedUsers(
											selectedUsers.filter(
												(id) => id !== user.id
											)
										);
									}
								}}
								className="w-5 h-5"
							/>
							<span>{user.email}</span>
						</div>
					))}
			</Modal>

			{/* Remove Users Modal */}
			<Modal
				title="حذف دانشجو از گروه"
				isOpen={showRemoveUserModal}
				onClose={() => setShowRemoveUserModal(false)}
				onSave={handleRemoveUsers}
			>
				{groupUsers
					.filter((user) =>
						user.email
							.toLowerCase()
							.includes(searchTerm.toLowerCase())
					)
					.map((user) => (
						<div
							key={user.id}
							className="flex items-center justify-between p-3"
						>
							<input
								type="checkbox"
								checked={!selectedUsers.includes(user.id)}
								onChange={(e) => {
									if (!e.target.checked) {
										setSelectedUsers([
											...selectedUsers,
											user.id,
										]);
									} else {
										setSelectedUsers(
											selectedUsers.filter(
												(id) => id !== user.id
											)
										);
									}
								}}
								className="w-5 h-5"
							/>
							<span>{user.email}</span>
						</div>
					))}
			</Modal>
		</div>
	);
};

export default GroupManagement;
