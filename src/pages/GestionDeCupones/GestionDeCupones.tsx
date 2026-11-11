import { ChangeEvent, useMemo, useState, SubmitEvent } from "react";
import { Container } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaPercent,
  FaPlus,
  FaSearch,
  FaStar,
  FaTicketAlt,
} from "react-icons/fa";
import CouponItem from "@/components/Coupons/CouponItem";
import CouponForm from "@/components/Coupons/CouponForm";
import LoadingSpinner from "@/components/UI/LoadingSpinner";
import { Coupon } from "@/types";
import { toast } from "sonner";
import { useCoupons } from "@/hooks/useCoupon";
import styles from "@/components/Coupons/Coupons.module.css";

export default function GestionDeCupones() {
  const [newCupon, setNewCupon] = useState({
    codigo: "",
    descuento: "",
  });
  const [crearCupon, setCrearCupon] = useState(false);
  const [search, setSearch] = useState("");

  const {
    coupons: cupones,
    isLoading,
    isError,
    error,
    saveCoupon,
    deleteCoupon,
    isSaving,
  } = useCoupons();

  // FILTRADO POR CODIGO
  const cuponesFiltrados = useMemo(() => {
    const term = search.trim().toUpperCase();
    if (!term) return cupones;
    return cupones.filter((cupon) => cupon.codigo.toUpperCase().includes(term));
  }, [cupones, search]);

  // INDICADORES
  const descuentoPromedio = cupones.length
    ? Math.round(
        cupones.reduce(
          (acc, cupon) => acc + Number(cupon.descuento),
          0,
        ) / cupones.length,
      )
    : 0;

  const mejorDescuento = cupones.length
    ? Math.max(...cupones.map((cupon) => Number(cupon.descuento)))
    : 0;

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

    const dataToSave: Omit<Coupon, "id"> = {
      codigo: newCupon.codigo.trim().toUpperCase(),
      descuento: descuentoNum,
    };

    try {
      await saveCoupon(dataToSave);
      setNewCupon({ codigo: "", descuento: "" });
      setCrearCupon(false);
    } catch (err) {
      console.error(
        "Error al crear el cupón:",
        err instanceof Error ? err.message : err,
      );
    }
  };

  const handleDelete = (cuponId: string) => {
    const cupon = cupones.find((c) => c.id === cuponId);

    toast.warning(`¿Eliminar el cupón ${cupon?.codigo ?? ""}?`, {
      description: "Esta acción no se puede deshacer.",
      action: {
        label: "Eliminar",
        onClick: async () => {
          try {
            await deleteCoupon(cuponId);
          } catch (err) {
            console.error(
              "Error al eliminar el cupón:",
              err instanceof Error ? err.message : err,
            );
          }
        },
      },
      cancel: {
        label: "Cancelar",
        onClick: () => {},
      },
    });
  };

  const handleCancel = () => {
    setCrearCupon(false);
    setNewCupon({ codigo: "", descuento: "" });
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCupon({ ...newCupon, [name]: value });
  };

  return (
    <Container className="py-5 transicion-pagina">
      <div className={styles.page}>
        {/* ENCABEZADO */}
        <div className={styles.pageHeader}>
          <div>
            <Link
              to="/admin"
              className="d-inline-flex align-items-center gap-2 text-text-secondary text-decoration-none mb-2"
              style={{ fontSize: "0.8rem" }}
            >
              <FaArrowLeft />
              <span>Volver al panel</span>
            </Link>
            <h2 className={styles.title}>Administración de Cupones</h2>
            <p className={styles.subtitle}>
              Creá y gestioná los códigos de descuento que los clientes pueden
              aplicar al momento de la compra.
            </p>
          </div>

          <div className={styles.headerActions}>
            {!crearCupon && (
              <button
                className="btn-gold d-inline-flex align-items-center gap-2"
                onClick={() => setCrearCupon(true)}
              >
                <FaPlus style={{ fontSize: "0.75rem" }} />
                <span>Crear cupón</span>
              </button>
            )}
          </div>
        </div>

        {/* INDICADORES */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaTicketAlt />
            </div>
            <div>
              <div className={styles.statValue}>{cupones.length}</div>
              <div className={styles.statLabel}>Cupones activos</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <FaPercent />
            </div>
            <div>
              <div className={styles.statValue}>{descuentoPromedio}%</div>
              <div className={styles.statLabel}>Descuento promedio</div>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.statIconCrimson}`}>
              <FaStar />
            </div>
            <div>
              <div className={styles.statValue}>{mejorDescuento}%</div>
              <div className={styles.statLabel}>Mejor descuento</div>
            </div>
          </div>
        </div>

        {/* FORMULARIO DE ALTA */}
        {crearCupon && (
          <CouponForm
            onSubmit={handleSubmit}
            onChange={handleChange}
            onCancel={handleCancel}
            submitting={isSaving}
            coupon={newCupon}
          />
        )}

        {/* BUSCADOR */}
        {cupones.length > 0 && (
          <div className={styles.searchWrap}>
            <FaSearch className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Buscar cupón por código..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar cupón por código"
            />
          </div>
        )}

        {/* LISTADO */}
        {isLoading ? (
          <LoadingSpinner text="Cargando cupones..." minHeight="240px" />
        ) : isError ? (
          <div className="text-danger text-center py-4">
            Error al cargar los cupones:{" "}
            {(error as Error)?.message || "Ocurrió un error inesperado"}
          </div>
        ) : cupones.length === 0 ? (
          <div className={styles.emptyState}>
            <FaTicketAlt className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>Todavía no hay cupones</h3>
            <p className={styles.emptyText}>
              Creá tu primer cupón de descuento para reducir el precio de
              cualquier producto del catálogo.
            </p>
            {!crearCupon && (
              <button
                className="btn-gold d-inline-flex align-items-center gap-2"
                onClick={() => setCrearCupon(true)}
              >
                <FaPlus style={{ fontSize: "0.75rem" }} />
                <span>Crear el primero</span>
              </button>
            )}
          </div>
        ) : cuponesFiltrados.length === 0 ? (
          <div className={styles.emptyState}>
            <FaSearch className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>Sin resultados</h3>
            <p className={styles.emptyText}>
              No encontramos cupones que coincidan con{" "}
              <strong>"{search}"</strong>. Probá con otro código.
            </p>
          </div>
        ) : (
          <div className={styles.couponGrid}>
            {cuponesFiltrados.map((cupon) => (
              <CouponItem key={cupon.id} coupon={cupon} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}
