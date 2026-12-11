import { ProtectedRoute } from "@/auth/ProtectedRoute";
import EntregasPage from "@/modules/entregas/pages/EntregasPage";

export default function PainelEntregas() {
  return (
    <ProtectedRoute permissao="CARDAPIO_ENTREGA_VISUALIZAR_PROPRIAS">
      <EntregasPage />
    </ProtectedRoute>
  );
}
