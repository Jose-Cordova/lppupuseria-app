// Confirmaciones con SweetAlert2 (misma paleta de la app).
import Swal from "sweetalert2";

export const confirmar = ({ titulo, texto = "", boton = "Sí, continuar", peligro = false }) =>
  Swal.fire({
    title: titulo,
    text: texto,
    icon: peligro ? "warning" : "question",
    showCancelButton: true,
    confirmButtonText: boton,
    cancelButtonText: "Cancelar",
    confirmButtonColor: peligro ? "#A83224" : "#B8452A",
    cancelButtonColor: "#7A6A60",
    reverseButtons: true,
    focusCancel: true,
  }).then((resultado) => resultado.isConfirmed);
