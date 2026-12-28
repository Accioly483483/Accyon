/* Especialidades da Accyon. Fonte única: cartas (components/CartasEspecialidades)
   e pop-up "Especialidades" (components/EspecialidadesModal), ambos na Home. */
export const ESPECIALIDADES = [
  "Redes Sociais",
  "Identidade Visual",
  "Criação de Sites",
  "Landing pages",
  "Páginas de Venda",
  "Construção de sistemas",
  "Ferramentas sob medida",
  "Processos comerciais",
] as const;

export type Especialidade = (typeof ESPECIALIDADES)[number];
