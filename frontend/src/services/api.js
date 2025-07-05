// src/services/api.js
import Axios from "axios";
import { API_SERVER } from "./config";

// Create an instance of axios with the base URL set
const axios = Axios.create({
	baseURL: API_SERVER,
	headers: {
		"Content-Type": "application/json",
	},
});

// Add response interceptor for handling 401 errors
axios.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			// Clear local storage
			localStorage.clear();
			// Redirect to login page
			window.location.href = "/login";
		}
		return Promise.reject(error);
	}
);

// Example GET request with token in the headers
export const getData = async (endpoint) => {
	try {
		const authToken = localStorage.getItem("authToken");
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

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
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

		const response = await axios.post(endpoint, data, { headers });
		return response.data;
	} catch (error) {
		console.error("API POST Error:", error);
		throw error;
	}
};

// PATCH request function
export const patchData = async (endpoint, data) => {
	try {
		const authToken = localStorage.getItem("authToken");
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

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
		const headers = authToken
			? {
					Authorization: `Bearer ${authToken}`,
			  }
			: {};

		const response = await axios.delete(endpoint, { headers });
		return response;
	} catch (error) {
		console.error("API DELETE Error:", error);
		throw error;
	}
};

// Export the axios instance for direct use in components
export { axios };
