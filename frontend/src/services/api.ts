import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000, // 1 minute timeout for AI processing
});

export interface TripCreateRequest {
  destination: string;
  days: number;
  dates?: string;
  budget: number;
  currency: string;
  travelers: string;
  style: string;
  accommodation: string;
  food: string;
  interests: string[];
  notes?: string;
}

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  trip_id?: string;
}

export const api = {
  createTrip: async (tripData: TripCreateRequest): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>("/trip/create", tripData);
    return response.data;
  },
  getTrip: async (tripId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.get<ApiResponse<any>>(`/trip/${tripId}`);
    return response.data;
  },
  saveTrip: async (tripData: any): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>("/trip/save", tripData);
    return response.data;
  },
};
