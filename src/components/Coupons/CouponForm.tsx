import { ChangeEvent, SubmitEvent } from "react";
import { FaTicketAlt } from "react-icons/fa";
import styles from "./Coupons.module.css";

interface NewCouponType {
  codigo: string;
  descuento: string;
}

interface CouponFormProps {
  onSubmit: (e: SubmitEvent) => void;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onCancel: () => void;
  submitting: boolean;
  coupon: NewCouponType;
}

export default function CouponForm({
  onSubmit,
  onChange,
  onCancel,
  submitting,
  coupon,
}: CouponFormProps) {
  return (
    <form onSubmit={onSubmit} className={styles.formCard}>
      <div className={styles.formHeader}>
        <FaTicketAlt style={{ color: "var(--accent-gold)" }} />
        <h3 className={styles.formTitle}>Nuevo cupón</h3>
      </div>

      <div className={styles.formGrid}>
        {/* CODIGO */}
        <div>
          <label htmlFor="codigo" className={styles.fieldLabel}>
            Código
          </label>
          <input
            type="text"
            name="codigo"
            id="codigo"
            required
            maxLength={20}
            autoFocus
            placeholder="NOCTURNA20"
            className={`${styles.input} ${styles.inputMono}`}
            onChange={onChange}
            value={coupon.codigo}
          />
        </div>

        {/* DESCUENTO */}
        <div>
          <label htmlFor="descuento" className={styles.fieldLabel}>
            Descuento
          </label>
          <div className={styles.fieldWrap}>
            <input
              type="number"
              name="descuento"
              id="descuento"
              className={`${styles.input} ${styles.inputWithSuffix}`}
              value={coupon.descuento}
              onChange={onChange}
              max={100}
              min={1}
              step={1}
              placeholder="20"
              required
            />
            <span className={styles.inputSuffix}>%</span>
          </div>
        </div>
      </div>

      <div className={styles.formActions}>
        <button
          type="button"
          className="btn-outline-gold"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancelar
        </button>
        <button className="btn-gold" type="submit" disabled={submitting}>
          {submitting ? "Guardando..." : "Crear cupón"}
        </button>
      </div>
    </form>
  );
}
