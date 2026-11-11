import { Product } from "@/types";
import { Link } from "react-router-dom";
import { FaStar, FaPen, FaTrashAlt } from "react-icons/fa";
import styles from "./Admin.module.css";

interface ProductTableProps {
  products: Product[];
  handleEdit: (product: Product) => void;
  handleDelete: (productId: string) => void;
}

const STOCK_LOW = 5;

const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='44' height='58'><rect width='44' height='58' fill='%231A1A1F'/><text x='22' y='33' font-family='sans-serif' font-size='9' fill='%239B97A8' text-anchor='middle'>Sin img</text></svg>";

const getTypeClass = (tipo: string) => {
  switch (tipo?.toLowerCase()) {
    case "manga":
      return styles.tipoManga;
    case "comic":
      return styles.tipoComic;
    default:
      return styles.tipoLibro;
  }
};

const getStockClass = (stock: number) => {
  if (stock <= 0) return styles.stockOut;
  if (stock <= STOCK_LOW) return styles.stockLow;
  return styles.stockOk;
};

export default function ProductTable({
  products,
  handleEdit,
  handleDelete,
}: ProductTableProps) {
  return (
    <>
      {/* VISTA DE TABLA (ESCRITORIO) */}
      <div className={styles.tableCard}>
        <div className="table-responsive">
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Tipo</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Calificación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className={styles.productCell}>
                      <img
                        src={product.imagen || PLACEHOLDER_IMAGE}
                        alt={product.titulo}
                        className={styles.cover}
                        onError={(e) => {
                          e.currentTarget.src = PLACEHOLDER_IMAGE;
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <Link
                          to={`/producto/${product.id}`}
                          className={styles.productTitle}
                          title={product.titulo}
                        >
                          {product.titulo}
                        </Link>
                        <span className={styles.productAuthor}>
                          {product.autor}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`${styles.badge} ${getTypeClass(product.tipo)}`}
                    >
                      {product.tipo}
                    </span>
                  </td>

                  <td>
                    <span className={styles.price}>
                      ${product.precio.toLocaleString("es-AR")}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`${styles.badge} ${getStockClass(product.stock)}`}
                    >
                      {product.stock}
                    </span>
                  </td>

                  <td>
                    <span className={styles.rating}>
                      <FaStar className={styles.ratingIcon} />
                      {Number(product.calificacion ?? 0).toFixed(1)}
                    </span>
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={() => handleEdit(product)}
                        title="Editar producto"
                        aria-label={`Editar ${product.titulo}`}
                      >
                        <FaPen />
                      </button>
                      <button
                        type="button"
                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                        onClick={() => handleDelete(product.id)}
                        title="Eliminar producto"
                        aria-label={`Eliminar ${product.titulo}`}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* VISTA DE TARJETAS (MOVIL) */}
      <div className={styles.cardList}>
        {products.map((product) => (
          <article key={product.id} className={styles.productCard}>
            <img
              src={product.imagen || PLACEHOLDER_IMAGE}
              alt={product.titulo}
              className={styles.cover}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
            />

            <div className={styles.productCardInfo}>
              <div className={styles.productCardTop}>
                <Link
                  to={`/producto/${product.id}`}
                  className={styles.productTitle}
                  title={product.titulo}
                >
                  {product.titulo}
                </Link>
                <span className={styles.price}>
                  ${product.precio.toLocaleString("es-AR")}
                </span>
              </div>

              <div className={styles.productCardMeta}>
                <span className={`${styles.badge} ${getTypeClass(product.tipo)}`}>
                  {product.tipo}
                </span>
                <span
                  className={`${styles.badge} ${getStockClass(product.stock)}`}
                >
                  {product.stock} en stock
                </span>
                <span className={styles.rating}>
                  <FaStar className={styles.ratingIcon} />
                  {Number(product.calificacion ?? 0).toFixed(1)}
                </span>
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => handleEdit(product)}
                title="Editar producto"
                aria-label={`Editar ${product.titulo}`}
              >
                <FaPen />
              </button>
              <button
                type="button"
                className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                onClick={() => handleDelete(product.id)}
                title="Eliminar producto"
                aria-label={`Eliminar ${product.titulo}`}
              >
                <FaTrashAlt />
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
