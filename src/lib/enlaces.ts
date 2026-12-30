import negocio from '../data/negocio.json';

const numero = negocio.telefono.replace(/\D/g, '');
export const whatsapp = (mensaje = 'Quiero cotizar un servicio') =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
export const llamar = `tel:${negocio.telefono}`;
export const numeroWhatsApp = numero;
