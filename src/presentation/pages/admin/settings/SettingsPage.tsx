import { Save, Settings, Store, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';

import { AdminTitle } from '@/presentation/components/admin/AdminTitle';
import { ProfileContent } from '@/presentation/components/settings/ProfileContent';

import { SecurityPassContent } from '@/presentation/components/settings/SecurityPassContent';

export const SettingsPage = () => {
  return (
    <div className="max-w-6xl w-full mx-auto">
      <div className="space-y-8">
        {/* Header */}
        <AdminTitle title="Ajustes" Icon={Settings} />

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-neutral-50">
            <TabsTrigger value="general">General</TabsTrigger>

            <TabsTrigger value="profile">Perfil</TabsTrigger>
            <TabsTrigger value="security">Seguridad</TabsTrigger>
          </TabsList>

          {/* GeneralContent */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Detalles de la tienda</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border rounded-lg px-4">
                  <div className="flex items-center gap-5 border-b py-2.5">
                    <Store className="text-muted-foreground size-5" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-base font-medium">
                        La Hermandad
                      </span>
                      <span className="font-medium text-sm text-muted-foreground">
                        Sin correo electrónico
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-5 py-2.5">
                    <Phone className="text-muted-foreground size-5" />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-base font-medium">Teléfono</span>
                      <span className="font-medium text-sm text-muted-foreground">
                        Sin numero de teléfono
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>ID de pedido</CardTitle>
                <CardDescription>
                  Se muestra en la pagina de pedidos, las paginas de cliente
                  para identificar el pedido
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FieldGroup>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Field>
                      <FieldLabel>Prefijo</FieldLabel>
                      <Input type="text" defaultValue="#" />
                    </Field>
                    <Field>
                      <FieldLabel>Sufijo</FieldLabel>
                      <Input type="text" />
                    </Field>
                  </div>
                  <Field>
                    <p>Su ID de pedido aparecerá como #1001, #1002, #1003...</p>
                  </Field>
                  <Field orientation="horizontal" className="justify-end">
                    <Button>
                      <Save className="size-4" />
                      Guardar cambios
                    </Button>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ProfileContent */}
          <TabsContent value="profile" className="space-y-6">
            <ProfileContent />
          </TabsContent>

          {/* SecurityContent */}
          <TabsContent value="security" className="space-y-6">
            <SecurityPassContent />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SettingsPage;
