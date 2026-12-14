export const posPinPattern = {
  value: /^(?!([0-9])\1{5}$)(?!123456$|654321$|000111$)[0-9]{6}$/,
  message:
    'El PIN debe contener exactamente seis dígitos y no puede ser un patrón repetido.',
};

export const emailPattern = {
  value: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/,
  message: 'Correo electrónico inválido',
};
