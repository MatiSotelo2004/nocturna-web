import { useState } from "react";
import { Coupon } from "@/types";
import { FaTrash, FaCopy, FaCheck, FaTicketAlt } from "react-icons/fa";
import { toast } from "sonner";
import styles from "./Coupons.module.css";

interface CouponItemProps {
  coupon: Coupon;
  onDelete: (id: string) => void;
}

export default function CouponItem({ coupon, onDelete }: CouponItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(coupon.codigo);
      } else {
        // Fallback para navegadores sin Clipboard API (contextos no seguros)
        const helper = document.createElement("textarea");
        helper.value = coupon.codigo;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }

      setCopied(true);
      toast.success(`Código ${coupon.codigo} copiado al portapapeles`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el código. Copialo manualmente.");
    }
  };

  return (
    <article className={styles.couponCard}>
      {/* SELLO CON EL DESCUENTO */}
      <div className={styles.couponStub}>
        <span className={styles.discountValue}>-{coupon.descuento}%</span>
        <span className={styles.discountLabel}>Descuento</span>
      </div>

      {/* CODIGO Y ACCIONES */}
      <div className={styles.couponBody}>
        <div className={styles.codeRow}>
          <span className={styles.couponCode} title={coupon.codigo}>
            {coupon.codigo}
          </span>

          <div className={styles.couponActions}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={handleCopy}
              title="Copiar código"
              aria-label={`Copiar el código ${coupon.codigo}`}
            >
              {copied ? <FaCheck /> : <FaCopy />}
            </button>

            <button
              type="button"
              className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
              onClick={() => onDelete(coupon.id)}
              title="Eliminar cupón"
              aria-label={`Eliminar el cupón ${coupon.codigo}`}
            >
              <FaTrash />
            </button>
          </div>
        </div>

        <p className={styles.couponMeta}>
          <FaTicketAlt />
          Aplicable a todo el catálogo
        </p>
      </div>
    </article>
  );
}
