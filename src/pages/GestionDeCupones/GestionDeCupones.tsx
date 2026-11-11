import { ChangeEvent, useState, SubmitEvent } from "react";
import CouponItem from "@/components/Coupons/CouponItem";
import CouponForm from "@/components/Coupons/CouponForm";
import LoadingSpinner from "@/components/UI/LoadingSpinner";
import { Coupon } from "@/types";
import { toast } from "sonner";
import { useCoupons } from "@/hooks/useCoupon";

export default function GestionDeCupones() {
  const [newCupon, setNewCupon] = useState({
    codigo: "",
    descuento: "",
  });
  const [crearCupon, setCrearCupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    coupons: cupones,
    isLoading,
    isError,
    error,
    saveCoupon,
    deleteCoupon,
  } = useCoupons();

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (!newCupon.codigo.trim() || !newCupon.descuento) {
      toast.error("Por favor, complete todos los campos");
      return;
    }

    const descuentoNum = parseInt(newCupon.descuento, 10);
    if (isNaN(descuentoNum) || descuentoNum < 1 || descuentoNum > 100) {
      toast.error("El descuento debe ser un porcentaje válido entre 1 y 100");
      return;
    }

    setSubmitting(true);
    try {
      const dataToSave: Omit<Coupon, "id"> = {
        codigo: newCupon.codigo.trim().toUpperCase(),
        descuento: descuentoNum,
      };

      await saveCoupon(dataToSave);

      setNewCupon({
        codigo: "",
        descuento: "",
      });
      setCrearCupon(false);
    } catch (err) {
      console.error(
        "Error al crear el cupón:",
        err instanceof Error ? err.message : err,
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cuponId: string) => {
    if (window.confirm("¿Está seguro de que desea eliminar este cupón?")) {
      try {
        await deleteCoupon(cuponId);
      } catch (err) {
        console.error(
          "Error al eliminar el cupón:",
          err instanceof Error ? err.message : err,
        );
      }
    }
  };

  const handleCancel = () => {
    setNewCupon({
      codigo: "",
      descuento: "",
    });
    setCrearCupon(false);
    setSubmitting(false);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCupon({ ...newCupon, [name]: value });
  };

  return (
    <div
      className="transicion-pagina"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "3rem",
        paddingTop: "5%",
        minHeight: "80vh",
      }}
    >
      <h2 className="text-accent-primary">Administración de Cupones</h2>

      <section
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: "100%",
          maxWidth: "600px",
        }}
      >
        {isLoading ? (
          <LoadingSpinner text="Cargando cupones..." minHeight="200px" />
        ) : isError ? (
          <div className="text-danger mb-4 text-center">
            Error al cargar los cupones:{" "}
            {(error as Error)?.message || "Ocurrió un error inesperado"}
          </div>
        ) : cupones.length === 0 ? (
          <p className="text-muted mb-4">No hay cupones registrados.</p>
        ) : (
          cupones.map((cupon) => (
            <CouponItem key={cupon.id} coupon={cupon} onDelete={handleDelete} />
          ))
        )}

        {crearCupon && (
          <CouponForm
            coupon={newCupon}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            onChange={handleChange}
            submitting={submitting}
          />
        )}

        {!crearCupon && (
          <button className="btn-gold mt-3" onClick={() => setCrearCupon(true)}>
            Crear Cupón
          </button>
        )}
      </section>
    </div>
  );
}
