import { useInfiniteQuery, UseInfiniteQueryOptions, QueryKey, InfiniteData } from "@tanstack/react-query";
import { axiosClient } from "../api/axiosClient";
import { BaseApiResponse } from "../types/DataTypes";
import { useInfiniteScroll } from "./useInfiniteScroll";

export const useApiInfiniteQuery = <T extends BaseApiResponse>(
    key: QueryKey,
    url: string,
    params?: Record<string, unknown>,
    options?: Omit<UseInfiniteQueryOptions<T, Error, InfiniteData<T>>, 'queryKey' | 'queryFn' | 'getNextPageParam' | 'initialPageParam'>
) => {
    const queryInfo = useInfiniteQuery<T, Error, InfiniteData<T>>({
        queryKey: key,
        queryFn: async ({ pageParam = 1 }) => {
            const { data } = await axiosClient.get<T>(url, {
                params: {
                    ...params,
                    page_no: pageParam,
                },
            });
            return data;
        },
        initialPageParam: 1,
        getNextPageParam: (lastPage: T, allPages) => {
            // Use total_pages for pagination logic
            const totalPages = lastPage.total_pages || 0;
            const nextPage = allPages.length + 1;

            if (nextPage <= totalPages) {
                return nextPage;
            }
            return undefined;
        },
        ...options,
    });

    const { lastElementRef } = useInfiniteScroll({
        isFetching: queryInfo.isFetchingNextPage,
        hasNextPage: !!queryInfo.hasNextPage,
        fetchNextPage: queryInfo.fetchNextPage,
    });

    return {
        ...queryInfo,
        lastElementRef,
    };
};
