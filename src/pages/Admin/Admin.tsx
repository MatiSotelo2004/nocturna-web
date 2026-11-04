import { useState, useRef, ChangeEvent, SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { Container, Button } from "react-bootstrap";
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

// INTERFACES
interface ProductFormData extends Omit<
  Product,
  "id" | "precio" | "stock" | "calificacion"
> {
  precio: string;
  stock: string;
  calificacion: string;
}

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

  const apiKeyImgbb = "be0f52c7f77738c01b17dd458af35dea";

  // Usa la colleccion products de tanstack query
  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ["products", "all"],
    queryFn: getAllProducts,
    staleTime: 1000 * 60 * 10,
  });

  const queryClient = useQueryClient();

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
    if (window.confirm("¿Está seguro de que desea eliminar este producto?")) {
      deleteProductMutation.mutate(productId);
    }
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
      <Container
        className="py-5 transicion-pagina"
        style={{ minHeight: "80vh" }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-accent-primary">Panel de Administración</h2>
          <div className="d-flex gap-3">
            <Link to="/gestion-cupones">
              <Button className="btn-gold">Gestionar Cupones</Button>
            </Link>
            <Button
              className="btn-gold"
              onClick={() => {
                setIsEditMode(false);
                setShowForm(true);
              }}
            >
              Agregar Producto
            </Button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner
            text="Cargando catálogo administrativo..."
            minHeight="300px"
          />
        ) : products.length === 0 ? (
          <div className="text-center py-5 text-text-secondary">
            No hay productos registrados en el sistema.
          </div>
        ) : (
          <ProductTable
            products={products}
            handleDelete={handleDelete}
            handleEdit={handleEdit}
          />
        )}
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
