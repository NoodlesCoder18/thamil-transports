import { useQuery, UseQueryOptions, QueryKey } from "@tanstack/react-query";
import { axiosClient } from "../api/axiosClient";

export const useApiQuery = <T>(
  key: QueryKey,
  url: string,
  params?: Record<string, any>,
  options?: Omit<UseQueryOptions<T, Error>, 'queryKey' | 'queryFn'>
) => {
  return useQuery<T, Error>({
    queryKey: key,
    queryFn: async () => {
      const { data } = await axiosClient.get<T>(url, { params });
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};
