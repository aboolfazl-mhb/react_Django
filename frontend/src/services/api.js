import Axios from "axios";
import { API_SERVER } from "./config";

// Create an instance of axios with the base URL set
const axios = Axios.create({
	baseURL: API_SERVER,
	headers: {
		"Content-Type": "application/json",
		"X-Client-Type": "web",
	},
});

// Example GET request with token in the headers
export const getData = async (endpoint) => {
	try {
		const authToken = localStorage.getItem("authToken");

		// If the token is available, include it in the request headers
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

		// Make the request with the Authorization header if the token is available
		const response = await axios.get(endpoint, { headers });

		return response.data;
	} catch (error) {
		console.error("API GET Error:", error);
		throw error;
	}
};

// Example POST request with token in the headers
export const postData = async (endpoint, data, isFileUpload) => {
	try {
		const authToken = localStorage.getItem("authToken");

		// Prepare headers, don't set Content-Type when sending FormData
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
					// Content-Type will be set by FormData automatically
			  }
			: {};

		// Make the POST request with the Authorization header if the token is available
		const response = await axios.post(endpoint, data, { headers });

		return response.data;
	} catch (error) {
		console.error("API POST Error:", error);
		throw error;
	}
};

// New PATCH request function
export const patchData = async (endpoint, data) => {
	try {
		const authToken = localStorage.getItem("authToken");

		// If the token is available, include it in the request headers
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

		// Make the PATCH request with the Authorization header if the token is available
		const response = await axios.patch(endpoint, data, { headers });

		return response.data;
	} catch (error) {
		console.error("API PATCH Error:", error);
		throw error;
	}
};

// DELETE request function
export const deleteData = async (endpoint) => {
	try {
		const authToken = localStorage.getItem("authToken");

		// If the token is available, include it in the request headers
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

		// Make the DELETE request with the Authorization header if the token is available
		const response = await axios.delete(endpoint, { headers });

		return response;
	} catch (error) {
		console.error("API DELETE Error:", error);
		throw error;
	}
};
