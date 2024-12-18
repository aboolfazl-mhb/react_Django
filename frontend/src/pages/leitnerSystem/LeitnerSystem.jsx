import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// files
import { getData, postData } from "../../services/api"; // Adjust the path to your api.js file

function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

	async function fetchCategories() {
		setIsLoading(true);
		try {
			// Fetch categories and decks
			const data = await getData("leitner/lightner-boxes/");
			const decks = await getData("leitner/decks/");

			console.log(decks);

			// Extract IDs from both responses
			const dataDeckIds = data.map((item) => item.deck); // IDs from Leitner boxes
			const missingDecks = decks.filter(
				(deck) => !dataDeckIds.includes(deck.id)
			); // Find missing decks

			// For each missing deck, call the API to add it to Leitner
			for (const deck of missingDecks) {
				await addDeckToLeitner(deck.id); // Call the POST API for each missing deck
			}

			setCategories(data); // Set categories from Leitner boxes
		} catch (error) {
			console.error(
				"Failed to fetch categories or update Leitner boxes:",
				error
			);
		} finally {
			setIsLoading(false);
		}
	}

	// Function to call the POST API
	async function addDeckToLeitner(deckId) {
		try {
			const response = await postData("leitner/lightner-boxes/", {
				deck: deckId.toString(), // Convert ID to string if required
			});
			console.log(
				`Successfully added deck ${deckId} to Leitner:`,
				response
			);
		} catch (error) {
			console.error(`Failed to add deck ${deckId} to Leitner:`, error);
		}
	}

	// Fetch categories from the backend
	useEffect(() => {
		fetchCategories();
	}, []);

	const handleCategoryClick = (categoryId, deckId) => {
		navigate(`/leitner-box/${categoryId}/${deckId}`);
	};

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-end px-4 py-3 bg-[#192017]">
				<h1 className="text-lg font-bold text-right">فصل‌ها</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<div className="loader"></div>{" "}
					{/* Replace with a spinner or loader */}
				</div>
			) : categories.length === 0 ? (
				// No categories found
				<div className="flex justify-center items-center h-[80vh]">
					<p className="text-lg text-gray-400">هیچ فصلی یافت نشد</p>
				</div>
			) : (
				// Categories List
				<div className="mt-4">
					{categories.map((category) => (
						<div
							key={category.id}
							className="bg-[#1f241d] text-right text-white p-4 mb-4 rounded-lg shadow-md hover:bg-[#2a3227] cursor-pointer"
							onClick={() =>
								handleCategoryClick(category.id, category.deck)
							}
						>
							{category.deck_name}
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export default LeitnerSystem;
