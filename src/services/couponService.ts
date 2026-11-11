import { db } from "@/firebase/config";
import { Coupon } from "@/types";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

const COUPONS_COLLECTION = "cupones";


export const getCoupons = async (): Promise<Coupon[]> => {
  try {
    const couponsCollection = collection(db, COUPONS_COLLECTION);
    const res = await getDocs(couponsCollection);
    return res.docs.map(
      (docSnap) =>
        ({
          id: docSnap.id,
          ...docSnap.data(),
        }) as Coupon,
    );
  } catch (error) {
    console.error("Error al obtener cupones:", error);
    throw error;
  }
};


export const saveCoupon = async (
  coupon: Omit<Coupon, "id">,
): Promise<string> => {
  try {
    const couponsCollection = collection(db, COUPONS_COLLECTION);
    const docRef = await addDoc(couponsCollection, {
      codigo: coupon.codigo.trim().toUpperCase(),
      descuento: Number(coupon.descuento),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error al guardar cupón:", error);
    throw error;
  }
};

export const deleteCoupon = async (id: string): Promise<void> => {
  try {
    const couponsCollection = collection(db, COUPONS_COLLECTION);
    const docRef = doc(couponsCollection, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`Error al eliminar cupón con ID ${id}:`, error);
    throw error;
  }
};
