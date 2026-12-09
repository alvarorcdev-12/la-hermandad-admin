import { getUserByIdAction } from '@/actions/users/get-user-by-id.action';
import { getUserPosPinAction } from '@/actions/users/get-user-pos-pin.action';
import { updateUserAction } from '@/actions/users/update-user.action';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export const useUser = (id: string) => {
  const queryClient = useQueryClient();
  const queryUser = useQuery({
    queryKey: ['user', { id }],
    queryFn: () => getUserByIdAction(id || ''),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const queryUserPin = useQuery({
    queryKey: ['user-pin', { id }],
    queryFn: () => getUserPosPinAction(id || ''),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const mutation = useMutation({
    mutationFn: updateUserAction,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['users'],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ['user', { id }],
      });
      // Invalidar POS PIN
      queryClient.invalidateQueries({
        queryKey: ['user-pin', { id }],
      });
    },
  });

  return {
    queryClient,
    queryUser,
    queryUserPin,
    mutation,
  };
};
