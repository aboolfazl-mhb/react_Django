import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getData } from "../../services/api"; // Your existing getData function

const Home = () => {
	const navigate = useNavigate();

	const [isAdmin, setIsAdmin] = useState(false);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const checkUserAdminStatus = async () => {
			// Check if the user is logged in (assume authToken is stored in localStorage)
			const authToken = localStorage.getItem("authToken");

			if (!authToken) {
				// If not logged in, redirect to the login page
				navigate("/");
				return;
			}

			try {
				// Make the API call to check admin status
				const response = await getData("users/is-admin/");

				// If the response indicates the user is an admin, set the state to true
				if (response.is_admin) {
					setIsAdmin(true);
				} else {
					setIsAdmin(false);
				}
			} catch (error) {
				console.error("Error checking admin status:", error);
				setIsAdmin(false);
			} finally {
				setLoading(false); // Stop loading once the API call is completed
			}
		};

		checkUserAdminStatus();
	}, [navigate]);

	// Show loading state while checking admin status
	if (loading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<p>Loading...</p>
			</div>
		);
	}

	// Define the list of buttons for normal users
	const items = [
		{ name: "افزودن لغت", color: "bg-red-400", route: "/categories" },
		{
			name: "سیستم Leitner",
			color: "bg-emerald-500",
			route: "/leitner-system",
		},
		{ name: "تعیین سطح", color: "bg-cyan-500", route: "/level-check" },
		// {
		// 	name: "پشتیبان گیری از داده ها",
		// 	color: "bg-orange-500",
		// 	route: "/backup",
		// },
		{
			name: "لینک اینستاگرام",
			color: "bg-purple-500",
			route: "/instagram-link",
		},
		{ name: "درباره برنامه", color: "bg-gray-700", route: "/about" },
		{ name: "سوالات متداول", color: "bg-green-500", route: "/faq" },
	];

	return (
		<div className="font-Dana min-h-screen bg-green-200 flex flex-col">
			{/* Header */}
			<div className="bg-green-500 py-4 text-right px-6">
				<h1 className="text-white text-xl font-bold">جعبه لایتنر</h1>
			</div>

			{/* Buttons */}
			<div className="flex-grow flex flex-col gap-4 p-6">
				{items.map((item, index) => (
					<button
						key={index}
						className={`w-full py-3 rounded-lg text-white font-bold ${item.color} shadow-md hover:opacity-90`}
						onClick={() => navigate(item.route)}
					>
						{item.name}
					</button>
				))}

				{/* Conditionally render the admin button if the user is an admin */}
				{isAdmin && (
					<button
						className="w-full py-3 rounded-lg text-white font-bold bg-gray-500 shadow-md hover:opacity-90"
						onClick={() => navigate("/admin")}
					>
						پنل ادمین
					</button>
				)}
			</div>
		</div>
	);
};

export default Home;
