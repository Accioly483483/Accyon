import { Button } from "./Button";

const URL = `https://wa.me/5521979700821?text=${encodeURIComponent("Quero ser especialista")}`;

/** "Falar com especialista": abre o WhatsApp da Accyon com a mensagem pronta. */
export function EspecialistaButton({ arrow, className }: { arrow?: boolean; className?: string }) {
  return (
    <Button href={URL} variant="primary" arrow={arrow} className={className}>
      Falar com especialista
    </Button>
  );
}
