import { useState } from 'react';
import { Navigate, useParams } from 'react-router';

import {
  ChevronDown,
  CirclePause,
  CirclePlay,
  Eye,
  EyeOff,
  Pencil,
  UserShield,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Field,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { toast } from '@/components/ui/toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

import { UserFormDialog } from '@/presentation/components/user/UserFormDialog';
import { AdminTitle } from '@/presentation/components/admin/AdminTitle';

import { cn } from 'cn';

import { useUser } from '@/presentation/hooks/user/useUser';

import { changeStatusAction } from '@/actions/users/change-status.action';
import { CustomConfirmDialog } from '@/presentation/components/shared/CustomConfirmDialog';

import type { User } from '@/domain/entities/user.entity';

const getDialogConfirm = (
  user: User,
): { title: string; description: string } => {
  return user.isActive
    ? {
        title: `¿Estas seguro de desactivar a ${user.name}`,
        description: 'El usuario desactivo, ya no tendrá ningún acceso',
      }
    : {
        title: `¿Estas seguro de reactivar a ${user.name}`,
        description: '',
      };
};

const ProfileUserStaffPage = () => {
  const { id } = useParams();

  const { mutation, queryUser, queryUserPin, queryClient } = useUser(id || '');

  const [showPin, setShowPin] = useState(false);

  const [isOpenDialog, setIsOpenDialog] = useState(false);

  const [isOpenConfirm, setIsOpenConfirm] = useState(false);

  const handleUpdateUser = async (
    userForm: Partial<User & { posPin: string }>,
  ) => {
    await mutation.mutateAsync(userForm, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['users'] });
        queryClient.invalidateQueries({ queryKey: ['user', { id }] });
        queryClient.setQueryData(['user', { id }], user);

        setIsOpenDialog(false);
        toast.add({
          type: 'success',
          title: 'Usuario guardado.',
        });
      },
      onError: () => {
        toast.add({
          type: 'error',
          title: 'Error en guardar usuario.',
        });
      },
    });
  };

  const handleChangeStatus = async () => {
    try {
      const user = await changeStatusAction(id || '');

      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['user', { id }] });
      queryClient.setQueryData(['user', { id }], user);

      toast.add({
        type: 'success',
        title: `Usuario ${user.isActive ? 'Activado' : 'Desactivado'}`,
      });

      setIsOpenConfirm(false);
    } catch (error) {
      console.log({ error });

      toast.add({
        type: 'error',
        title: 'Ocurrió un error',
      });
    }

    setIsOpenConfirm(false);
  };

  if (queryUser.isError && queryUserPin.isError) {
    return <Navigate to="/admin/users" replace />;
  }

  if (queryUser.isLoading || queryUserPin.isLoading) {
    return <h1>Cargando...</h1>;
  }

  if (!queryUser.data) {
    return <Navigate to="/admin/users" replace />;
  }

  const user = queryUser.data;

  const posPin = queryUserPin.data?.pin || '';

  return (
    <>
      <div className="max-w-6xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AdminTitle
              title={user.name}
              Icon={UserShield}
              prevHref="/admin/users"
            />
            <Badge
              className={cn(
                user.isActive
                  ? 'text-emerald-800 bg-emerald-200 dark:text-emerald-200 dark:bg-emerald-800/40'
                  : 'text-red-800 bg-red-200 dark:text-red-200 dark:bg-red-800/40',
              )}
            >
              {user.isActive ? 'Activo' : 'Inactivo'}
            </Badge>
          </div>
          {user.role === 'CASHIER' && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" size="sm">
                    Acciones
                    <ChevronDown />
                  </Button>
                }
              />
              <DropdownMenuContent className="w-auto p-1" align="center">
                <DropdownMenuItem
                  onClick={() => {
                    setIsOpenConfirm(true);
                  }}
                >
                  {user.isActive ? (
                    <>
                      <CirclePause />
                      Desactivar
                    </>
                  ) : (
                    <>
                      <CirclePlay />
                      Activar
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="mt-4">
          <div className="space-y-5">
            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Imagen */}
                    <Avatar className="size-12">
                      <AvatarFallback>{user.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-base">{user.name}</p>
                      <div className="text-muted-foreground inline-flex items-center gap-1.5 text-base">
                        <span className="text-sm font-medium">PIN:</span>
                        <span className="text-sm font-medium select-none">
                          {showPin ? posPin : '••••••'}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          className="size-6 text-muted-foreground hover:text-foreground transition-colors"
                          onClick={() => setShowPin((prev) => !prev)}
                          title={showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                        >
                          {showPin ? (
                            <EyeOff className="size-3.5" />
                          ) : (
                            <Eye className="size-3.5" />
                          )}
                          <span className="sr-only">
                            {showPin ? 'Ocultar PIN' : 'Mostrar PIN'}
                          </span>
                        </Button>
                      </div>
                    </div>
                  </div>
                  <Button
                    size="icon-sm"
                    className="text-muted-foreground"
                    variant="ghost"
                    onClick={() => setIsOpenDialog(true)}
                  >
                    <Pencil />
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <FieldSet>
                  <FieldLegend>Rol</FieldLegend>
                </FieldSet>
                <FieldGroup>
                  <Field>
                    <NativeSelect defaultValue={user.role} disabled>
                      <NativeSelectOption value="CASHIER">
                        Cajero
                      </NativeSelectOption>
                      <NativeSelectOption value="OWNER">
                        Propietario
                      </NativeSelectOption>
                    </NativeSelect>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <UserFormDialog
        className="sm:max-w-2xl"
        open={isOpenDialog}
        user={user}
        posPin={posPin}
        onOpenChange={setIsOpenDialog}
        onSubmit={handleUpdateUser}
      />

      <CustomConfirmDialog
        className="sm:max-w-xl"
        open={isOpenConfirm}
        onOpenChange={setIsOpenConfirm}
        title={getDialogConfirm(user).title}
        description={getDialogConfirm(user).description}
        onAction={handleChangeStatus}
      />
    </>
  );
};

export default ProfileUserStaffPage;
