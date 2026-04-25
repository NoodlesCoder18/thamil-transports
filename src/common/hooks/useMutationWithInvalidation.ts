import { useQueryClient, MutationKey } from '@tanstack/react-query';
import { useApiMutation } from './useApiMutation';
import { toast } from 'react-toastify';
import { BaseApiResponse } from '@common/types/DataTypes';

interface UseMutationWithInvalidationOptions {
  queryKeys: string[][];
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (response: BaseApiResponse) => void;
  resetPage?: () => void;
  mutationKey?: MutationKey;
}

export const useMutationWithInvalidation = <TBody = unknown>(
  options: UseMutationWithInvalidationOptions
) => {
  const queryClient = useQueryClient();
  const { queryKeys, successMessage, onSuccess, resetPage, mutationKey } = options;

  return useApiMutation<BaseApiResponse, TBody>({
    mutationKey,
    onSuccess: (response: BaseApiResponse) => {
      if (response.success) {
        toast.success(response.message || successMessage);
        queryKeys.forEach(key => queryClient.invalidateQueries({ queryKey: key }));
        resetPage?.();
        onSuccess?.(response);
      } else {
        toast.error(response.message);
      }
    },  });
};
