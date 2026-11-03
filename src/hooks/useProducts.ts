import { useState } from "react";
import { getAllProducts } from "@/services/productService";
import { useSearchStore } from "@/stores/useSearchStore";
import { useQuery } from "@tanstack/react-query";

const PRODUCTS_PER_PAGE = 8;

export function useProducts() {
  const busqueda = useSearchStore((state) => state.busqueda);
  const setBusqueda = useSearchStore((state) => state.setBusqueda);

  // Controla cuantos libros hay en pantalla
  const [productsInPage, setProductsInPage] = useState(PRODUCTS_PER_PAGE);

  // 1. Usa TanStack Query para traer la informacion de los libros
  const {
    data: allProducts = [],
    isLoading: cargando,
    isError,
    error: queryError,
  } = useQuery({
    queryKey: ["products", "all"],
    queryFn: getAllProducts,
    staleTime: 1000 * 60 * 10,
  });

  // 2. Filtro de búsqueda
  const term = busqueda.trim().toLowerCase();
  const productosFiltrados = allProducts.filter((prod) => {
    if (!term) return true;
    return (
      prod.titulo.toLowerCase().includes(term) ||
      prod.autor.toLowerCase().includes(term) ||
      prod.genero.toLowerCase().includes(term)
    );
  });
  const productosOrdenados = [...productosFiltrados].sort((a, b) => {
    const tieneStockA = (a.stock ?? 0) > 0 ? 1 : 0;
    const tieneStockB = (b.stock ?? 0) > 0 ? 1 : 0;

    // Los libros sin stock van al fondo
    if (tieneStockA !== tieneStockB) {
      return tieneStockB - tieneStockA;
    }

    // Los de mayor calificacion van primero
    const diffCalificacion = (b.calificacion ?? 0) - (a.calificacion ?? 0);
    if (diffCalificacion !== 0) {
      return diffCalificacion;
    }

    // Si llegan a tener la misma calificacion, se desempata por stock
    return (b.stock ?? 0) - (a.stock ?? 0);
  });

  // 3. Paginación visual
  const productosAMostrar = term
    ? productosOrdenados
    : productosOrdenados.slice(0, productsInPage);

  const hayMas = !term && productsInPage < productosOrdenados.length;

  const cargarMas = () => {
    setProductsInPage((prev) => prev + PRODUCTS_PER_PAGE);
  };
  const verMenos = () => {
    setProductsInPage(PRODUCTS_PER_PAGE);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return {
    productos: productosAMostrar,
    totalCargados: productosAMostrar.length,
    busqueda,
    setBusqueda,
    cargando,
    cargandoMas: false,
    hayMas,
    error: isError
      ? (queryError as Error).message || "Error al cargar productos."
      : null,
    cargarMas,
    verMenos,
  };
}
