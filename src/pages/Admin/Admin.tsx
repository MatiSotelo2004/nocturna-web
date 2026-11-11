import { useState, useRef, useMemo, ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
import {
  FaChevronDown,
  FaPlus,
  FaSearch,
  FaBook,
  FaLayerGroup,
  FaCoins,
  FaExclamationTriangle,
} from "react-icons/fa";
import LoadingSpinner from "@/components/UI/LoadingSpinner";
import ProductForm from "@/components/ProductForm/ProductForm";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
} from "@/services/productService";
import ProductTable from "@/components/Admin/ProductTable";
import { Product } from "@/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import styles from "@/components/Admin/Admin.module.css";

// INTERFACES
interface ProductFormData extends Omit<
  Product,
  "id" | "precio" | "stock" | "calificacion"
> {
  precio: string;
  stock: string;
  calificacion: string;
}

const STOCK_LOW = 5;

export default function Admin() {
  // Estados para producto e imagen
  const [dataForm, setDataForm] = useState<ProductFormData>({
    titulo: "",
    autor: "",
    descripcion: "",
    genero: "",
    tipo: "",
    precio: "",
    stock: "",
    calificacion: "",
    imagen: "",
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tipoProducto = ["Libro", "Manga", "Comic"];

  // Estados para el CRUD y control de flujo
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Estados de los filtros de la tabla
  const [search, setSearch] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");

  const apiKeyImgbb = "be0f52c7f77738c01b17dd458af35dea";

  // Usa la colleccion products de tanstack query
  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ["products", "all"],
    queryFn: getAllProducts,
    staleTime: 1000 * 60 * 10,
  });

  const queryClient = useQueryClient();

  // INDICADORES DEL CATALOGO
  const stats = useMemo(() => {
    const valorCatalogo = products.reduce(
      (acc, product) => acc + product.precio * product.stock,
      0,
    );
    const unidades = products.reduce((acc, product) => acc + product.stock, 0);
    const sinStock = products.filter((product) => product.stock <= 0).length;
    const stockBajo = products.filter(
      (product) => product.stock > 0 && product.stock <= STOCK_LOW,
    ).length;

    return { valorCatalogo, unidades, sinStock, stockBajo };
  }, [products]);

  // TIPOS DISPONIBLES PARA FILTRAR
  const tiposDisponibles = useMemo(
    () => [...new Set(products.map((product) => product.tipo))].sort(),
    [products],
  );

  // FILTRADO DE PRODUCTOS
  const productosFiltrados = useMemo(() => {
    const term = search.trim().toLowerCase();

    return products.filter((product) => {
      const coincideTexto =
        !term ||
        product.titulo.toLowerCase().includes(term) ||
        product.autor.toLowerCase().includes(term);

      const coincideTipo = !tipoFiltro || product.tipo === tipoFiltro;

      return coincideTexto && coincideTipo;
    });
  }, [products, search, tipoFiltro]);

  // Guardar (Crear o Editar)
  const saveProductMutation = useMutation({
    mutationFn: async ({
      dataToSave,
      id,
    }: {
      dataToSave: Omit<Product, "id">;
      id?: string | null;
    }) => {
      if (id) {
        await updateProduct(id, dataToSave);
        return { isEdit: true };
      } else {
        await createProduct(dataToSave);
        return { isEdit: false };
      }
    },
    onSuccess: ({ isEdit }) => {
      // Invalida todos los queries que empiecen con "productos"
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success(
        isEdit
          ? "Producto actualizado exitosamente"
          : "Producto agregado exitosamente",
      );
    },
    onError: (error) => {
      console.error("Error al procesar el producto: ", error);
      toast.error(
        "Error al procesar el producto. Por favor, inténtelo de nuevo.",
      );
    },
  });

  // Eliminar
  const deleteProductMutation = useMutation({
    mutationFn: (productId: string) => deleteProduct(productId),
    onSuccess: () => {
      // Invalida todos los queries que empiecen con "productos"
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Producto eliminado exitosamente");
    },
    onError: (error) => {
      console.error("Error al eliminar el producto: ", error);
      toast.error(
        "Error al eliminar el producto. Por favor, inténtelo de nuevo.",
      );
    },
  });

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let imagenUrl = dataForm.imagen || "";

    try {
      if (imagenFile) {
        // Subir la imagen a imgbb
        const formData = new FormData();
        formData.append("image", imagenFile);
        const imgbbResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${apiKeyImgbb}`,
          {
            method: "POST",
            body: formData,
          },
        );
        const imgbbData = await imgbbResponse.json();
        if (!imgbbData.success) {
          throw new Error("Error al subir la imagen a imgbb");
        }
        imagenUrl = imgbbData.data.url;
        console.log("Imagen subida a imgbb con éxito:", imagenUrl);
      } else if (!isEditMode) {
        toast.warning(
          "Por favor, seleccione una imagen antes de enviar el formulario.",
        );
        setSubmitting(false);
        return;
      }

      const dataToSave: Omit<Product, "id"> = {
        titulo: dataForm.titulo,
        autor: dataForm.autor,
        descripcion: dataForm.descripcion || "",
        genero: dataForm.genero,
        tipo: dataForm.tipo,
        precio: parseFloat(dataForm.precio),
        stock: parseInt(dataForm.stock),
        calificacion: parseFloat(dataForm.calificacion),
        imagen: imagenUrl,
      };

      // Actualiza el listado de productos con useMutation
      saveProductMutation.mutate({
        dataToSave,
        id: isEditMode ? editingProductId : null,
      });

      // Cerrar formulario y resetear
      handleCancel();
    } catch (error) {
      console.error("Error al procesar el producto: ", error);
      toast.error(
        "Error al procesar el producto. Por favor, inténtelo de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setDataForm({ ...dataForm, [name]: value });
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImagenFile(e.target.files[0]);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProductId(product.id);
    setIsEditMode(true);
    setDataForm({
      titulo: product.titulo,
      autor: product.autor,
      descripcion: product.descripcion || "",
      genero: product.genero,
      tipo: product.tipo,
      precio: product.precio.toString(),
      stock: product.stock.toString(),
      calificacion: product.calificacion.toString(),
      imagen: product.imagen,
    });
    setShowForm(true);
  };

  const handleDelete = (productId: string) => {
    const product = products.find((p) => p.id === productId);

    toast.warning(`¿Eliminar "${product?.titulo ?? "este producto"}"?`, {
      description: "Esta acción no se puede deshacer.",
      action: {
        label: "Eliminar",
        onClick: () => deleteProductMutation.mutate(productId),
      },
      cancel: {
        label: "Cancelar",
        onClick: () => {},
      },
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setIsEditMode(false);
    setEditingProductId(null);
    setDataForm({
      titulo: "",
      autor: "",
      descripcion: "",
      genero: "",
      tipo: "",
      precio: "",
      stock: "",
      calificacion: "",
      imagen: "",
    });
    setImagenFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!showForm) {
    return (
      <Container className="py-5 transicion-pagina">
        <div className={styles.page}>
          {/* ENCABEZADO */}
          <div className={styles.pageHeader}>
            <div>
              <h2 className={styles.title}>Panel de Administración</h2>
              <p className={styles.subtitle}>
                Gestioná el catálogo de la tienda: agregá, editá y eliminá
                productos, y mantené los cupones de descuento al día.
              </p>
            </div>

            <div className={styles.headerActions}>
              <Link
                to="/gestion-cupones"
                className="btn-outline-gold d-inline-flex align-items-center gap-2 text-decoration-none"
              >
                <span>Gestionar Cupones</span>
              </Link>
              <Button
                className="btn-gold d-inline-flex align-items-center gap-2"
                onClick={() => {
                  setIsEditMode(false);
                  setShowForm(true);
                }}
              >
                <FaPlus style={{ fontSize: "0.75rem" }} />
                <span>Agregar Producto</span>
              </Button>
            </div>
          </div>

          {/* INDICADORES */}
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statIcon}>
                <FaBook />
              </div>
              <div>
                <div className={styles.statValue}>{products.length}</div>
                <div className={styles.statLabel}>Productos</div>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.statIconGreen}`}>
                <FaLayerGroup />
              </div>
              <div>
                <div className={styles.statValue}>{stats.unidades}</div>
                <div className={styles.statLabel}>Unidades en stock</div>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.statIconAmber}`}>
                <FaCoins />
              </div>
              <div>
                <div className={`${styles.statValue} ${styles.statValueSm}`}>
                  ${stats.valorCatalogo.toLocaleString("es-AR")}
                </div>
                <div className={styles.statLabel}>Valor del catálogo</div>
              </div>
            </div>

            <div className={styles.statCard}>
              <div className={`${styles.statIcon} ${styles.statIconCrimson}`}>
                <FaExclamationTriangle />
              </div>
              <div>
                <div className={styles.statValue}>
                  {stats.sinStock + stats.stockBajo}
                </div>
                <div className={styles.statLabel}>Requieren atención</div>
              </div>
            </div>
          </div>

          {/* BARRA DE FILTROS */}
          {products.length > 0 && (
            <div className={styles.toolbar}>
              <div className={styles.searchWrap}>
                <FaSearch className={styles.searchIcon} />
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Buscar por título o autor..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Buscar productos por título o autor"
                />
              </div>

              <div className={styles.selectWrap}>
                <select
                  className={styles.select}
                  value={tipoFiltro}
                  onChange={(e) => setTipoFiltro(e.target.value)}
                  aria-label="Filtrar por tipo de producto"
                >
                  <option value="">Todos los tipos</option>
                  {tiposDisponibles.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {tipo}
                    </option>
                  ))}
                </select>
                <FaChevronDown className={styles.selectIcon} />
              </div>

              <span className={styles.resultCount}>
                {productosFiltrados.length} de {products.length} productos
              </span>
            </div>
          )}

          {/* LISTADO */}
          {loading ? (
            <LoadingSpinner
              text="Cargando catálogo administrativo..."
              minHeight="300px"
            />
          ) : products.length === 0 ? (
            <div className={styles.emptyState}>
              <FaBook className={styles.emptyIcon} />
              <h3 className={styles.emptyTitle}>Catálogo vacío</h3>
              <p className={styles.emptyText}>
                Todavía no hay productos registrados. Agregá el primero para
                empezar a vender.
              </p>
              <Button
                className="btn-gold d-inline-flex align-items-center gap-2"
                onClick={() => {
                  setIsEditMode(false);
                  setShowForm(true);
                }}
              >
                <FaPlus style={{ fontSize: "0.75rem" }} />
                <span>Agregar Producto</span>
              </Button>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className={styles.emptyState}>
              <FaSearch className={styles.emptyIcon} />
              <h3 className={styles.emptyTitle}>Sin resultados</h3>
              <p className={styles.emptyText}>
                Ningún producto coincide con los filtros aplicados. Probá
                modificando la búsqueda o el tipo.
              </p>
            </div>
          ) : (
            <ProductTable
              products={productosFiltrados}
              handleDelete={handleDelete}
              handleEdit={handleEdit}
            />
          )}
        </div>
      </Container>
    );
  }

  return (
    <ProductForm
      dataForm={dataForm}
      handleChange={handleChange}
      handleSubmit={handleSubmit}
      handleFile={handleFile}
      isEditMode={isEditMode}
      loading={submitting}
      tipoProducto={tipoProducto}
      fileInputRef={fileInputRef}
      onCancel={handleCancel}
    />
  );
}
