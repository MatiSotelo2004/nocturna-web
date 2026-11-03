import { useState } from "react";
import { useParams } from "react-router-dom";
import { getProductById } from "@/services/productService";
import { useQuery } from "@tanstack/react-query";

export function useProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [cantidad, setCantidad] = useState(1);

  const {
    data: producto,
    isLoading: cargando,
    error: queryError,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProductById(id!),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
  });

  const error = !id
    ? "No se proporcionó uin ID de producto válido."
    : queryError
      ? (queryError as Error).message || "Error al cargar el producto"
      : "";

  const incrementar = () => {
    if (producto && cantidad < producto.stock) setCantidad((prev) => prev + 1);
  };

  const decrementar = () => {
    if (cantidad > 1) setCantidad((prev) => prev - 1);
  };

  return { producto, cargando, error, cantidad, incrementar, decrementar };
}
