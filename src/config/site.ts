export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5493571000000").replace(/\D/g, "");

export const site = {
  name: "Charrúa Implementos Agrícolas",
  url: "https://charruaimplementos.com",
  email: "ventas@charruaimplementos.com",
  address: "Parque Industrial, Río Tercero, Córdoba, Argentina",
  // Una instalación sin variables también queda protegida de la indexación.
  prototype: (process.env.NEXT_PUBLIC_IS_PROTOTYPE ?? "true") === "true",
};

export function whatsappUrl(text: string) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
}
