import { ProtectedRoute } from "@/auth/ProtectedRoute";
import PedidosPage from "@/modules/gestaoCardapio/pages/PedidosPage";

export default function PainelPedidos() {
  return (
    <ProtectedRoute permissao="CARDAPIO_PEDIDO_VISUALIZAR_PROPRIOS">
      <PedidosPage />
    </ProtectedRoute>
  );
}
