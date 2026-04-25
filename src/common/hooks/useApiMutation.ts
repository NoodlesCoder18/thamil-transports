import { useMutation, UseMutationOptions } from "@tanstack/react-query";
import { axiosClient } from "../api/axiosClient";

export type Method = "post" | "put" | "patch" | "delete";

export interface MutationArgs<TBody> {
  url: string;
  method?: Method;
  body?: TBody;
}

export function useApiMutation<
  TResponse,
  TBody = unknown,
>(
  options?: Omit<UseMutationOptions<
    TResponse,
    Error,
    MutationArgs<TBody>,
    unknown
  >, 'mutationFn'>
) {
  const mutationFn = async ({
    url,
    method = "post",
    body,
  }: MutationArgs<TBody>) => {
    const res = await axiosClient.request<TResponse>({
      url,
      method,
      data: body,
    });
    return res.data;
  };

  return useMutation<
    TResponse,
    Error,
    MutationArgs<TBody>,
    unknown
  >({
    mutationFn,
    ...options,
  });
}
