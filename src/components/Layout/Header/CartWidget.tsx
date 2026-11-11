import { useCartStore } from "@/stores/useCartStore";
import { Link, useLocation } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import styles from "./Header.module.css";

export default function CartWidget() {
  const cantidad = useCartStore((state) => state.getCartQuantity());
  const location = useLocation();
  const isActive = location.pathname === "/carrito";

  const label = cantidad
    ? `Carrito de compras, ${cantidad} producto${cantidad === 1 ? "" : "s"}`
    : "Carrito de compras, vacío";

  return (
    <Link
      to="/carrito"
      className={`${styles.cartButton} ${isActive ? "active" : ""}`}
      title="Ver carrito"
      aria-label={label}
    >
      <FaShoppingCart className={styles.cartIcon} />

      {cantidad > 0 && (
        <span className={styles.cartBadge} key={cantidad}>
          {cantidad > 99 ? "99+" : cantidad}
        </span>
      )}
    </Link>
  );
}
