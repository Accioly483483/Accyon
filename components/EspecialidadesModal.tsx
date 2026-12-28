"use client";

import { useRef } from "react";
import { Button } from "./Button";
import { Popup } from "./Popup";
import { ESPECIALIDADES } from "@/content/especialidades";

export function EspecialidadesModal() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button type="button" variant="primary" onClick={() => ref.current?.showModal()}>
        Especialidades
      </Button>
      <Popup ref={ref} label="Especialidades">
        <p className="mr-12 text-subtitulo text-ink">Especialidades</p>
        <ul className="mt-6 grid gap-3">
          {ESPECIALIDADES.map((texto) => (
            <li key={texto} className="border border-line px-4 py-3 text-corpo text-ink">
              {texto}
            </li>
          ))}
        </ul>
      </Popup>
    </>
  );
}
