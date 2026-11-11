import { getCoupons, saveCoupon, deleteCoupon } from "@/services/couponService";
import { Coupon } from "@/types";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCoupons() {
  const queryClient = useQueryClient();

  // Consulta para obtener todos los cupones
  const {
    data: coupons = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["coupons"],
    queryFn: getCoupons,
    staleTime: 1000 * 60 * 10,
  });

  // Mutación para eliminar cupón
  const deleteCouponMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteCoupon(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Cupón eliminado exitosamente");
    },
    onError: (err) => {
      console.error("Error al borrar el cupón:", err);
      toast.error("Error al borrar el cupón. Por favor, inténtelo de nuevo.");
    },
  });

  // Mutación para crear / guardar cupón
  const saveCouponMutation = useMutation({
    mutationFn: async (coupon: Omit<Coupon, "id">) => {
      return await saveCoupon(coupon);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
      toast.success("Cupón creado exitosamente");
    },
    onError: (err) => {
      console.error("Error al crear el cupón:", err);
      toast.error("Error al crear el cupón. Por favor, inténtelo de nuevo.");
    },
  });

  return {
    coupons,
    isLoading,
    isError,
    error,
    saveCoupon: saveCouponMutation.mutateAsync,
    deleteCoupon: deleteCouponMutation.mutateAsync,
    isSaving: saveCouponMutation.isPending,
    isDeleting: deleteCouponMutation.isPending,
    saveCouponMutation,
    deleteCouponMutation,
  };
}

export const useCoupon = useCoupons;
export default useCoupons;
