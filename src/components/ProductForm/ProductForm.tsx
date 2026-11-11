import { Container, Form, Button } from "react-bootstrap";
import styles from "./ProductForm.module.css";
import { Product } from "@/types";
import { ChangeEvent, SubmitEvent, Ref } from "react";
import { FaArrowLeft } from "react-icons/fa";

interface ProductFormData extends Omit<
  Product,
  "id" | "precio" | "stock" | "calificacion"
> {
  precio: string;
  stock: string;
  calificacion: string;
}
interface ProductFormProps {
  dataForm: ProductFormData;
  handleChange: (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => void;
  handleSubmit: (e: SubmitEvent) => void;
  handleFile: (e: ChangeEvent<HTMLInputElement>) => void;
  isEditMode: boolean;
  loading: boolean;
  tipoProducto: string[];
  fileInputRef: Ref<HTMLInputElement>;
  onCancel: () => void;
}

export default function ProductForm({
  dataForm,
  handleChange,
  handleSubmit,
  handleFile,
  isEditMode,
  loading,
  tipoProducto,
  fileInputRef,
  onCancel,
}: ProductFormProps) {
  return (
    <Container
      className="d-flex align-items-center justify-content-center py-5 transicion-pagina"
      style={{ minHeight: "80vh" }}
    >
      <div
        className={`${styles.formContainer} w-100`}
        style={{ maxWidth: "760px" }}
      >
        {/* ENCABEZADO */}
        <div className={styles.formHeader}>
          <button
            type="button"
            onClick={onCancel}
            className={`${styles.backLink} btn border-0 bg-transparent p-0`}
          >
            <FaArrowLeft style={{ fontSize: "0.75rem" }} />
            <span>Volver</span>
          </button>
        </div>

        <h2 className="text-accent-primary font-serif mb-4">
          {isEditMode ? "Editar Producto" : "Subir Nuevo Producto"}
        </h2>

        <Form onSubmit={handleSubmit} className="text-text-secondary">
          <div className={styles.formGrid}>
            {/* Titulo */}
            <Form.Group className={`${styles.formFull} mb-3`} controlId="formTitulo">
              <Form.Label className={styles.label}>Título</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ingrese el título del producto"
                value={dataForm.titulo}
                onChange={handleChange}
                className={styles.customInput}
                name="titulo"
                required
              ></Form.Control>
            </Form.Group>

            {/* Autor */}
            <Form.Group className={`${styles.formFull} mb-3`} controlId="formAutor">
              <Form.Label className={styles.label}>Autor</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ingrese el autor del producto"
                value={dataForm.autor}
                onChange={handleChange}
                className={styles.customInput}
                name="autor"
                required
              ></Form.Control>
            </Form.Group>

            {/* Descripcion */}
            <Form.Group className={`${styles.formFull} mb-3`} controlId="formDescripcion">
              <Form.Label className={styles.label}>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Ingrese la descripción del producto"
                type="text"
                value={dataForm.descripcion}
                onChange={handleChange}
                className={`${styles.customInput} resize-none`}
                style={{ resize: "none" }}
                name="descripcion"
              ></Form.Control>
            </Form.Group>

            {/* Genero */}
            <Form.Group className="mb-3" controlId="formGenero">
              <Form.Label className={styles.label}>Género</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ingrese el género"
                value={dataForm.genero}
                onChange={handleChange}
                required
                className={styles.customInput}
                name="genero"
              ></Form.Control>
            </Form.Group>

            {/* Tipo */}
            <Form.Group className="mb-3" controlId="formTipo">
              <Form.Label className={styles.label}>Tipo</Form.Label>
              <Form.Select
                value={dataForm.tipo}
                onChange={handleChange}
                required
                className={styles.customInput}
                name="tipo"
              >
                <option value="">Seleccione un tipo</option>
                {tipoProducto.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            {/* Precio */}
            <Form.Group className="mb-3" controlId="formPrecio">
              <Form.Label className={styles.label}>Precio</Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.01"
                value={dataForm.precio}
                onChange={handleChange}
                required
                className={styles.customInput}
                name="precio"
              ></Form.Control>
            </Form.Group>

            {/* Stock */}
            <Form.Group className="mb-3" controlId="formStock">
              <Form.Label className={styles.label}>Stock</Form.Label>
              <Form.Control
                type="number"
                min="0"
                value={dataForm.stock}
                onChange={handleChange}
                required
                className={styles.customInput}
                name="stock"
              ></Form.Control>
            </Form.Group>

            {/* Calificacion */}
            <Form.Group className="mb-3" controlId="formCalificacion">
              <Form.Label className={styles.label}>Calificación</Form.Label>
              <Form.Control
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={dataForm.calificacion}
                onChange={handleChange}
                required
                className={styles.customInput}
                name="calificacion"
              ></Form.Control>
            </Form.Group>

            {/* Imagen */}
            <Form.Group className={`${styles.formFull} mb-3`} controlId="formImagen">
              <Form.Label className={styles.label}>
                Imagen {isEditMode && "(opcional)"}
              </Form.Label>

              {isEditMode && dataForm.imagen && (
                <div className={styles.previewRow}>
                  <img
                    src={dataForm.imagen}
                    alt="Vista previa del producto"
                    className={styles.imagePreview}
                  />
                  <p className={styles.previewHint}>
                    Subí una imagen nueva solo si querés reemplazarla.
                  </p>
                </div>
              )}

              <Form.Control
                type="file"
                placeholder="Cargue la imagen del producto"
                accept="image/*"
                onChange={handleFile}
                required={!isEditMode}
                ref={fileInputRef}
                className={styles.customInput}
                name="imagen"
              ></Form.Control>
            </Form.Group>
          </div>

          <div className="d-flex gap-2 justify-content-end mt-3">
            {onCancel && (
              <Button
                variant="secondary"
                onClick={onCancel}
                disabled={loading}
                className="btn-outline-gold"
              >
                Cancelar
              </Button>
            )}
            <Button
              variant="primary"
              type="submit"
              disabled={loading}
              className="btn-gold"
            >
              {loading
                ? "Guardando..."
                : isEditMode
                  ? "Guardar Cambios"
                  : "Subir Producto"}
            </Button>
          </div>
        </Form>
      </div>
    </Container>
  );
}
