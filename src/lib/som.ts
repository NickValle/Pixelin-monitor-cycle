const SOM_CLIQUE =
  "https://suvbdbxxhxchujhrpgyf.supabase.co/storage/v1/object/public/sounds/freesound_crunchpixstudio-button-394464.mp3";

export function tocarClique(): void {
  try {
    const som = new Audio(SOM_CLIQUE);
    void som.play().catch(() => {
      /* autoplay bloqueado ou som indisponível: segue sem áudio */
    });
  } catch {
    /* ambiente sem áudio */
  }
}
