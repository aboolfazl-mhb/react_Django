import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MdMoreVert } from "react-icons/md";
import { getData, patchData } from "../../services/api"; // Adjust the path to your api.js file

function LightnerBox() {
	const navigate = useNavigate();

	const { id, deckId } = useParams();
	const [stages, setStages] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [showDialog, setShowDialog] = useState(false);
	const [selectedStage, setSelectedStage] = useState(null);
	const [newDays, setNewDays] = useState("");
	const [uniqueStages, setUniqueStages] = useState([]); // New state for unique stages
	const [responseData, setResponseData] = useState([]);

	async function fetchStages() {
		setIsLoading(true);
		try {
			// Fetch the Lightner box data for the given deck ID
			const response = await getData(`leitner/lightner-boxes/${id}/`);

			// Update the state with the fetched stages
			setStages(response.stage_intervals || []);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		} finally {
			setIsLoading(false);
		}
	}

	async function fetchStagesColor() {
		setIsLoading(true);
		try {
			// Fetch the Lightner box data for the given deck ID
			const response = await getData(
				`leitner/lightner-boxes/${id}/reviews/`
			);

			// Store the response data in state
			setResponseData(response);

			// Filter out unique stages
			const uniqueStages = response.reduce((acc, item) => {
				if (!acc.some((stage) => stage.stage === item.stage)) {
					acc.push(item);
				}
				return acc;
			}, []);

			// Update the unique stages state
			setUniqueStages(uniqueStages);

			// Update the stages state with unique data if needed
			setStages((prevStages) =>
				prevStages.map((stage) => {
					const matched = uniqueStages.find(
						(uniqueStage) => uniqueStage.stage === stage.stage
					);
					return matched ? { ...stage, ...matched } : stage;
				})
			);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		} finally {
			setIsLoading(false);
		}
	}

	useEffect(() => {
		fetchStages();
		fetchStagesColor();
	}, [id]);

	const handleOpenDialog = (stage) => {
		setSelectedStage(stage);
		setShowDialog(true);
	};

	const handleCloseDialog = () => {
		setShowDialog(false);
		setNewDays("");
	};

	const handleSaveChanges = async () => {
		try {
			// Log the stages before updating
			console.log("Before Update:", stages);
			console.log(
				`Saving new interval for stage ${selectedStage.stage}: ${newDays}`
			);

			// Update the interval of the selected stage
			const updatedStages = stages.map((stage) => {
				if (stage.stage === selectedStage.stage) {
					return {
						...stage,
						interval: `${newDays} 00:00:00`, // Update the interval
					};
				}
				return stage;
			});

			// Log the updated stages to confirm changes
			console.log("After Update:", updatedStages);

			// Prepare the request body for the PATCH request
			const requestBody = {
				stage_intervals: updatedStages.map((stage) => ({
					stage: stage.stage,
					interval:
						stage.interval === "00:00:00"
							? "0 00:00:00"
							: stage.interval, // تغییر مقدار interval
				})),
			};

			// Send the updated stages to the API
			const response = await patchData(
				`leitner/lightner-boxes/${id}/`,
				requestBody
			);

			// Check the response for success
			if (response) {
				console.log(
					"Stage intervals successfully updated on the server."
				);
				setStages(updatedStages); // Update the state with the new stages
				handleCloseDialog(); // Close the dialog
			} else {
				console.error("Failed to update stages:");
			}
		} catch (error) {
			console.error("Error saving changes:", error);
		}
	};

	const handleDeleteStage = async () => {
		try {
			// Remove the selected stage from the list
			const updatedStages = stages.filter(
				(stage) => stage.stage !== selectedStage.stage
			);

			// Prepare the request body for the PATCH request
			const requestBody = {
				stage_intervals: updatedStages.map((stage) => ({
					stage: stage.stage,
					interval:
						stage.interval === "00:00:00"
							? "0 00:00:00"
							: stage.interval, // تغییر مقدار interval
					counts: stage.counts,
				})),
			};

			console.log(requestBody);

			// Send the updated stages to the API
			const response = await patchData(
				`leitner/lightner-boxes/${id}/`,
				requestBody
			);

			console.log("Stage successfully updated on the server.");
			setStages(updatedStages); // Update the state with the new stages
			handleCloseDialog(); // Close the dialog
		} catch (error) {
			console.error("Error deleting stage:", error);
		}
	};

	// In LeitnerBox component:
	const handleStageClick = (clickedStage) => {
		const isClickable = uniqueStages.some(
			(uniqueStage) => uniqueStage.stage === clickedStage.stage
		);

		if (isClickable) {
			const matchingCards = responseData.filter(
				(item) => item.stage === clickedStage.stage
			);

			const stageData = {
				stageNumber: clickedStage.stage,
				cards: matchingCards,
				stageId: id,
			};

			// ابتدا داده را به UTF-8 encode می‌کنیم و سپس به Base64 تبدیل می‌کنیم
			const encodedData = btoa(
				encodeURIComponent(JSON.stringify(stageData))
			);

			navigate(`/review-card/${encodedData}`);
		}
	};

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			<div className="flex items-center justify-between px-4 py-3 bg-[#192017]">
				<h1 className="text-lg font-bold text-right flex-grow">
					لایتنر باکس‌ها
				</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<p>Loading...</p>
				</div>
			) : (
				<div className="mt-4">
					{stages.map((stage) => {
						const isClickable = uniqueStages.some(
							(uniqueStage) => uniqueStage.stage === stage.stage
						);

						return (
							<div
								key={stage.stage}
								className={`p-4 mb-4 rounded-lg shadow-md relative ${
									isClickable
										? "bg-[#A5D6A7] cursor-pointer" // Add cursor-pointer for clickable stages
										: "bg-[#EF9A9A]"
								}`}
								onClick={() =>
									isClickable && handleStageClick(stage)
								}
							>
								<MdMoreVert
									className="absolute top-2 left-2 text-black cursor-pointer"
									onClick={(e) => {
										e.stopPropagation(); // Prevent stage click when clicking menu
										handleOpenDialog(stage);
									}}
								/>
								<p className="text-right font-bold text-black">
									مرحله: {stage.stage}
								</p>
								<p className="text-right font-medium text-black">
									تعداد کلمات: {stage.counts}
								</p>
								<p className="text-right font-medium text-black">
									{stage.stage === 1 ? (
										"Storage"
									) : stage.stage === 2 ? (
										"Free"
									) : (
										<>
											روز های مرور:{" "}
											{stage.interval.split(" ")[0] ===
											"00:00:00"
												? "0"
												: stage.interval.split(
														" "
												  )[0]}{" "}
											روز
										</>
									)}
								</p>
							</div>
						);
					})}
				</div>
			)}

			{/* Dialog */}
			{showDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
					<div className="bg-[#1f241d] text-white p-6 rounded-lg shadow-lg w-4/5 max-w-md">
						<h2 className="text-lg font-bold text-center mb-4">
							تغییر تعداد روزها یا حذف لایتنر باکس
						</h2>
						<p className="text-center mb-2">
							لطفاً تعداد روز را وارد کنید:
						</p>
						<input
							type="number"
							className="w-full p-2 rounded-lg text-black text-right"
							placeholder="تعداد روز"
							value={newDays}
							onChange={(e) => setNewDays(e.target.value)}
						/>
						<div className="flex justify-between mt-4">
							<button
								onClick={handleSaveChanges}
								disabled={!newDays}
								className={`px-4 py-2 rounded-lg ${
									newDays
										? "bg-[#A5D6A7] text-black"
										: "bg-gray-500 text-gray-300"
								}`}
							>
								ذخیره
							</button>
							<button
								onClick={handleCloseDialog}
								className="bg-gray-500 text-white px-4 py-2 rounded-lg"
							>
								لغو
							</button>
						</div>
						<button
							onClick={handleDeleteStage}
							className="bg-red-600 text-white w-full py-2 rounded-lg mt-4"
						>
							حذف لایتنر باکس
						</button>
					</div>
				</div>
			)}
		</div>
	);
}

export default LightnerBox;
