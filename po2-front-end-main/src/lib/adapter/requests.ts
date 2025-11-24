import axios, { AxiosError } from "axios";
import { BASE_URL } from "../helper/endpoints";

const request = axios.create({
  baseURL: BASE_URL,
});

// HTTP Methods
const handleResponse = async <T>(promise: Promise<any>): Promise<T> => {
  try {
    const res = await promise;
    return res.data as T;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      if (axiosError.response) {
        throw new Error(
          `Request failed with status ${
            axiosError.response.status
          }: ${JSON.stringify(axiosError.response.data)}`
        );
      } else if (axiosError.request) {
        throw new Error("No response received from the server");
      } else {
        throw new Error(`Request setup failed: ${axiosError.message}`);
      }
    } else {
      throw new Error(`An unexpected error occurred: ${error}`);
    }
  }
};

export const GET = <T>(url: string, config?: any) =>
  handleResponse<T>(request.get(url, config));
export const POST = <T>(url: string, data?: any, config?: any) =>
  handleResponse<T>(request.post(url, data, config));
export const PUT = <T>(url: string, data?: any, config?: any) =>
  handleResponse<T>(request.put(url, data, config));
export const DELETE = <T>(url: string, config?: any) =>
  handleResponse<T>(request.delete(url, config));

export default request;
